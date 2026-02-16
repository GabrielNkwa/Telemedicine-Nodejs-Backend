import DataAccessLog from "../../models/auditAndCompliance/dataAccessLogs.model.js";
import PatientProfile from "../../models/userProfiles/patientProfile.model.js"

// Create a new access log
export async function createAccessLog(request, reply) {
    try {
        if (!request.user) {
            return reply.code(401).send({ message: "Unauthorized" });
        }

        const patient_id = request.user._id;
        const { access_type, access_reason, accessed_by } = request.body;

        const log = new DataAccessLog({
            patient_id,
            accessed_by,
            access_type,
            access_reason: access_reason || null
        });

        await log.save();
        return reply.code(201).send(log);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}

export async function updateAccessLog(request, reply) {
    try {
        if (!request.user) {
            return reply.code(401).send({ message: "Unauthorized" });
        }

        const patient_id = request.user._id;
        const { access_type, access_reason } = request.body;

        const log = await DataAccessLog.findOneAndUpdate({
            patient_id,
            access_type,
            access_reason: access_reason || null
        });

        await log.save();
        return reply.code(201).send(log);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}

// Get logs for a specific patient
export async function getPatientProfile(request, reply) {
    try {
        const patientId = request.params.patientId;
        if (!request.user) {
            return reply.code(401).send({ message: "Unauthorized" });
        }

        const logs = await DataAccessLog.find({ accessed_by: request.user._id, patient_id: request.params.patientId })
        if (!logs) {
            return reply.code(401).send({ message: "Unauthorized" });
        }

        const patientProfile = await PatientProfile.findOne({ user_id: patientId})
        if (!patientProfile) {
            return reply.code(404).send({message: "Patient Profile not found"})
        }

        return reply.code(200).send(patientProfile);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}

// Edit patient profile securely
export async function editPatientProfile(request, reply) {
    try {
        const patientId = request.params.patientId;

        // Must be authenticated
        if (!request.user) {
            return reply.code(401).send({ message: "Unauthorized" });
        }

        // Check if user has an "edit" access log for this patient
        const log = await DataAccessLog.findOne({
            accessed_by: request.user._id,
            patient_id: patientId,
            access_type: "edit"
        });

        if (!log) {
            return reply.code(403).send({ message: "Forbidden: No edit permission" });
        }

        // Find patient profile
        const patientProfile = await PatientProfile.findOne({ user_id: patientId });
        if (!patientProfile) {
            return reply.code(404).send({ message: "Patient Profile not found" });
        }

        // Update allowed fields
        const updateFields = [
            "height_cm", "weight_kg", "preferred_pharmacy_id",
            "allergies", "chronic_conditions", "current_medications",
            "medical_history_summary", "family_medical_history"
        ];

        updateFields.forEach(field => {
            if (request.body[field] !== undefined) {
                patientProfile[field] = request.body[field];
            }
        });

        await patientProfile.save();

        // Log the edit action
        const editLog = new DataAccessLog({
            patient_id: patientId,
            accessed_by: request.user._id,
            access_type: "edit",
            access_reason: request.body.access_reason || "Profile update"
        });

        await editLog.save();

        return reply.code(200).send(patientProfile);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}

// Get logs
export async function getUserLogs(request, reply) {
    try {

        const logs = await DataAccessLog.find({ patient_id: request.user._id })
        if (!logs) {
            return reply.code(404).send({message: "Data Access Logs not found"})
        }

        return reply.code(200).send(logs);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}
