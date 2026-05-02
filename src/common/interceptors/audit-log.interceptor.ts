import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { DataSource } from 'typeorm';

import { AppRequest, getIpAddress } from 'src/libraries/common/http.interface';

import { AuditLogService } from '../../modules/audit-logs/audit-log.service';
import { AuditActionType } from '../constant/enum';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(
    private readonly auditLogService: AuditLogService,
    private readonly dataSource: DataSource,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<AppRequest>();
    const method = (request.method as string) || '';
    const { url, body, headers } = request;
    const userAgent = headers['user-agent'] as string;
    const user = request.logged;
    const action = this.mapMethodToAction(method);
    const entityName = this.extractEntityName(url);
    const entityId = this.extractEntityId(url, null);

    // Deteksi nama user khusus untuk LOGIN agar tidak muncul sebagai "System"
    let userName = user?.name || null;
    const userId = user?.id || null;

    if (!userName && (entityName === 'login' || url.includes('login')) && body) {
      const anyBody = body as any;
      userName = anyBody.username || anyBody.email || 'Guest';
    }

    let oldValues = null;

    // Jika UPDATE atau DELETE, coba ambil data lama dari DB sebelum diproses
    if (action && (action === AuditActionType.UPDATE || action === AuditActionType.DELETE) && entityName && entityId) {
      try {
        // Mencoba menebak nama entity dari URL (contoh: assessment-templates -> AssessmentTemplate)
        const entityClassName = this.toPascalCase(entityName);
        const repo = this.dataSource.getRepository(entityClassName);
        if (repo) {
          oldValues = await repo.findOne({ where: { id: entityId } as any });
        }
      } catch (e) {
        // Abaikan jika entity tidak ditemukan atau ID bukan UUID
      }
    }

    return next.handle().pipe(
      tap((responseBody) => {
        if (action) {
          const finalEntityId = entityId || this.extractEntityId(url, responseBody);
          this.auditLogService.log({
            user_id: userId,
            user_name: userName,
            action: action,
            entity_name: entityName,
            entity_id: finalEntityId,
            old_values: oldValues,
            new_values: action === AuditActionType.DELETE ? null : body,
            ip_address: getIpAddress(request),
            user_agent: userAgent,
          });
        }
      }),
    );
  }

  private mapMethodToAction(method: string): AuditActionType | null {
    switch (method) {
      case 'POST': return AuditActionType.CREATE;
      case 'PUT':
      case 'PATCH': return AuditActionType.UPDATE;
      case 'DELETE': return AuditActionType.DELETE;
      default: return null;
    }
  }

  private extractEntityName(url: string): string {
    const parts = url.split('?')[0].split('/');
    // Mengambil nama entity dari URL (asumsi /v1/assessment-templates)
    const name = parts[2] || parts[1] || 'unknown';
    return name;
  }

  private extractEntityId(url: string, responseBody: any): string {
    const parts = url.split('?')[0].split('/');
    const lastPart = parts[parts.length - 1];
    if (lastPart && lastPart.length > 20) { // Cek jika itu UUID
        return lastPart;
    }
    return responseBody?.id || responseBody?.data?.id || null;
  }

  private toPascalCase(s: string) {
    // Ubah plurals/kebab-case ke PascalCase singular sederhana
    // Contoh: assessment-templates -> AssessmentTemplate
    let name = s.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
    if (name.endsWith('s')) name = name.slice(0, -1);
    return name;
  }
}
