// Data Access Logs Middleware
import DataAccessLog from "../models/auditAndCompliance/dataAccessLogs.model.js";
import actionMap from "../constants/action.map.js";
import User from "../models/users/user.model.js";

export default async function dataAccessLogger(request, reply) {
  try {
    const userId = request.user ? request.user._id : null;
    let userName = "User";

    if (request.user && request.user.profile) {
      const firstName = request.user.profile?.first_name || "";
      const lastName = request.user.profile?.last_name || "";
      userName = `${firstName} ${lastName}`.trim() || "User";
    }

    const userAgent = request.headers["user-agent"] || "Unknown";
    const ip = request.ip || request.headers["x-real-ip"];

    const routePath = request.routerPath || request.url;
    const key = `${routePath}:${request.method}`;
    const mappedAction = actionMap[key];
    const action = mappedAction ? `${userName} ${mappedAction}` : null;

    await DataAccessLog.create({
      accessed_by: userId,
      user_agent: userAgent,
      accessed_url: request.url,       // raw URL with IDs
      access_method: request.method,
      ip_address: ip,
      success: reply.statusCode < 400,
      failure_reason: reply.statusCode >= 400 ? reply.statusMessage : null,
      action,
    });

    request.log.info(
      { statusCode: reply.statusCode, url: request.url, action },
      "Data access log saved"
    );
  } catch (err) {
    request.log.error("Failed to save data access log", err);
  }
}
