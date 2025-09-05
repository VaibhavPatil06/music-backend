import AuditLog from '../models/auditlog.model.js';

export async function log({ actor, action, resource, resourceId, meta, ip }) {
  const doc = await AuditLog.create({ actor, action, resource, resourceId, meta, ip });
  return doc;
}
export default { log };
