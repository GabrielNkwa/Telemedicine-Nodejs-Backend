// Data Access Logs

import DataAccessLog from "../models/auditAndCompliance/dataAccessLogs.model.js";

export default async function dataAccessLogger(request, reply) {
  try {
    const userId = request.user ? request.user._id : null;
    const userAgent = request.headers["user-agent"] || "Unknown";

    await DataAccessLog.create({
      accessed_by: userId,
      user_agent: userAgent,
      accessed_url: request.url,
      access_method: request.method,
      ip_address: request.ip,
      success: reply.statusCode < 400, // mark success/failure
      failure_reason: reply.statusCode >= 400 ? reply.statusMessage : null
    });

    request.log.info(
      { statusCode: reply.statusCode, url: request.url },
      "Data access log saved"
    );
  } catch (err) {
    request.log.error("Failed to save data access log", err);
  }
}
