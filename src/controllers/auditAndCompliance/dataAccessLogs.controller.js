import DataAccessLog from "../../models/auditAndCompliance/dataAccessLogs.model.js";

export async function getDataAccessLogs(request, reply) {
    try {

        const logs = await DataAccessLog.find().populate("accessed_by", "firstName lastName email");

        if (!logs || logs.length === 0) {
            return reply.code(404).send({message: "Data Access Logs not found"})
        }

        return logs;
    } catch (error) {
        return reply.code(500).send({ message: "Server error"});
    }
}

export async function getDataAccessLogsByUserId(request, reply) {
    try {
        const userId = request.user._id;

        const logs = await DataAccessLog.find({ accessed_by: userId }).populate("accessed_by", "email");

        if (!logs || logs.length === 0) {
            return reply.code(404).send({message: "Data Access Logs not found"})
        }

        return logs;
    } catch (error) {
        return reply.code(500).send({ message: "Server error"});
    }
}
