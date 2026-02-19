import AuditLog from "../../models/auditAndCompliance/auditLogs.model.js";

//  /data-access-logs/all?method=GET by method
//  /data-access-logs/all?startDate=2026-01-01&endDate=2026-02-01 by date
//  /data-access-logs/all?page=2&limit=20 pagination
//  /data-access-logs/all?search=/api/patient by url
//  /data-access-logs/all?search=Mozilla by user agent
//  /data-access-logs/all?search=192.168.1.1 by ip address
//  /data-access-logs/all?method=POST&startDate=2026-01-01&endDate=2026-02-01&search=Chrome&page=2&limit=20 combine filters

//  filter by method, date range, search across URL/user agent/IP, and paginate results

// GET all logs with filters + search + pagination
export async function getAuditLogs(request, reply) {
    try {
        const { method, startDate, endDate, search, page = 1, limit = 10 } = request.query || {};

        // Build query object
        const query = {};
        if (method) {
            query.access_method = method.toUpperCase();
        }

        if (startDate && isNaN(new Date(startDate).getTime())) {
          return reply.code(400).send({ message: "Invalid startDate format" });
        }

        if (endDate && isNaN(new Date(endDate).getTime())) {
          return reply.code(400).send({ message: "Invalid endDate format" });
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
        const totalLogs = await AuditLog.countDocuments(query);

        // Fetch logs
        const logs = await AuditLog.find(query)
            .populate("accessed_by", "firstName lastName email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitPerPage);

        return {
            data: logs ?? [],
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
export async function getAuditByUserId(request, reply) {
    try {
        const userId = request.params.user_id;
        const { method, startDate, endDate, search, page = 1, limit = 10 } = request.query || {};

        // Build query object
        const query = { accessed_by: userId };
        if (method) {
            query.access_method = method.toUpperCase();
        }

        if (startDate && isNaN(new Date(startDate).getTime())) {
          return reply.code(400).send({ message: "Invalid startDate format" });
        }
        
        if (endDate && isNaN(new Date(endDate).getTime())) {
          return reply.code(400).send({ message: "Invalid endDate format" });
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
        const totalLogs = await AuditLog.countDocuments(query);

        // Fetch logs
        const logs = await AuditLog.find(query)
            .populate("accessed_by", "email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitPerPage);

        return {
            data: logs ?? [],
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

