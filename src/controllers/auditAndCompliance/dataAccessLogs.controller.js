import DataAccessLog from "../../models/auditAndCompliance/dataAccessLogs.model.js";

//  /data-access-logs/all?method=GET by method
//  /data-access-logs/all?startDate=2026-01-01&endDate=2026-02-01 by date
//  /data-access-logs/all?page=2&limit=20 pagination
//  /data-access-logs/all?search=/api/patient by url
//  /data-access-logs/all?search=Mozilla by user agent
//  /data-access-logs/all?search=192.168.1.1 by ip address
//  /data-access-logs/all?method=POST&startDate=2026-01-01&endDate=2026-02-01&search=Chrome&page=2&limit=20 combine filters

//  filter by method, date range, search across URL/user agent/IP, and paginate results

// GET all logs with filters + search + pagination
export async function getDataAccessLogs(request, reply) {
    try {
        const { method, startDate, endDate, search, page = 1, limit = 10 } = request.query || {};

        // Build query object
        const query = {};
        if (method) {
            query.access_method = method.toUpperCase();
        }
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escapedSearch, "i");
            query.$or = [
                { accessed_url: regex },
                { user_agent: regex },
                { ip_address: regex }
            ];
        }

        // Pagination setup
        const currentPage = Math.max(1, parseInt(page, 10));
        const limitPerPage = Math.min(Math.max(1, parseInt(limit, 10)), 100);
        const skip = (currentPage - 1) * limitPerPage;

        // Count total
        const totalLogs = await DataAccessLog.countDocuments(query);

        // Fetch logs
        const logs = await DataAccessLog.find(query)
            .populate("accessed_by", "firstName lastName email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitPerPage);

        if (!logs || logs.length === 0) {
            return reply.code(404).send({ message: "Data Access Logs not found" });
        }

        return {
            data: logs,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalLogs,
                totalPages: Math.ceil(totalLogs / limitPerPage),
                nextPage: currentPage * limitPerPage < totalLogs ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null,
            },
        };
    } catch (error) {
        console.error(error);
        return reply.code(500).send({ message: "Server error" });
    }
}

// GET logs by userId with filters + search + pagination
export async function getDataAccessLogsByUserId(request, reply) {
    try {
        const userId = request.params.user_id;
        const { method, startDate, endDate, search, page = 1, limit = 10 } = request.query || {};

        // Build query object
        const query = { accessed_by: userId };
        if (method) {
            query.access_method = method.toUpperCase();
        }
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escapedSearch, "i");
            query.$or = [
                { accessed_url: regex },
                { user_agent: regex },
                { ip_address: regex }
            ];
        }

        // Pagination setup
        const currentPage = Math.max(1, parseInt(page, 10));
        const limitPerPage = Math.min(Math.max(1, parseInt(limit, 10)), 100);
        const skip = (currentPage - 1) * limitPerPage;

        // Count total
        const totalLogs = await DataAccessLog.countDocuments(query);

        // Fetch logs
        const logs = await DataAccessLog.find(query)
            .populate("accessed_by", "email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitPerPage);

        if (!logs || logs.length === 0) {
            return reply.code(404).send({ message: "Data Access Logs not found" });
        }

        return {
            data: logs,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalLogs,
                totalPages: Math.ceil(totalLogs / limitPerPage),
                nextPage: currentPage * limitPerPage < totalLogs ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null,
            },
        };
    } catch (error) {
        console.error(error);
        return reply.code(500).send({ message: "Server error" });
    }
}

export async function getUserDataAccessLogs(request, reply) {
    try {
        const userId = request.params.user_id || request.user._id;
        const page = parseInt(request.query.page, 10) || 1;
        const limit = Math.min(parseInt(request.query.limit, 10) || 20, 100);

        const filter = { 
            accessed_by: userId,
            access_method: { $in: ["POST", "PUT", "PATCH", "DELETE"] }
        };

        if (request.query.success !== undefined) {
        filter.success = request.query.success === "true";
        }

        // Only select the fields you want to expose
        const logs = await DataAccessLog.find(filter, {
            access_log_id: 1,
            accessed_by: 1,
            ip_address: 1,
            success: 1,
            action: 1,
            createdAt: 1,
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

        const total = await DataAccessLog.countDocuments(filter);

        return reply.code(200).send({
            page,
            limit,
            total,
            logs,
        });
    } catch (err) {
        request.log.error({ err }, "Failed to fetch data access logs");
        return reply.code(500).send({ error: "Failed to fetch data access logs" });
    }
}

