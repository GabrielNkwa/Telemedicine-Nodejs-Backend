import PatientProfile from "../../models/userProfiles/patientProfile.model.js";

// Create patient profile
export async function createPatientProfile(request, reply) {
    try {
        const { user_id } = request.body;

        // Required field validation
        if (!user_id) {
            return reply.code(400).send({ error: "user_id is required" });
        }

        // Whitelist allowed fields
        const allowedFields = [
            "user_id",
            "blood_group",
            "height_cm",
            "weight_kg",
            "emergency_contact_name",
            "emergency_contact_phone",
            "emergency_contact_relationship",
            "insurance_provider",
            "insurance_policy_number",
            "insurance_group_number",
            "preferred_pharmacy_id",
            "primary_doctor_id",
            "allergies",
            "chronic_conditions",
            "current_medications",
            "medical_history_summary",
            "family_medical_history"
        ];

        const profileData = {};
        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                profileData[field] = request.body[field];
            }
        }

        const newProfile = new PatientProfile(profileData);
        const savedProfile = await newProfile.save();

        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get patient profile by user_id
export async function getPatientProfile(request, reply) {
    try {
        const userId = request.params.user_id;
        const profile = await PatientProfile.findOne({ user_id: userId })
        .populate("primary_doctor_id preferred_pharmacy_id insurance_provider");

        if (!profile) {
        return reply.code(404).send({ error: "Patient profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update patient profile (safe fields only)
export async function updatePatientProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "blood_group",
            "height_cm",
            "weight_kg",
            "emergency_contact_name",
            "emergency_contact_phone",
            "emergency_contact_relationship",
            "insurance_provider",
            "insurance_policy_number",
            "insurance_group_number",
            "preferred_pharmacy_id",
            "primary_doctor_id",
            "allergies",
            "chronic_conditions",
            "current_medications",
            "medical_history_summary",
            "family_medical_history"
        ];

        if (String(userId) !== String(user_id)) {
            return reply.code(403).send({ error: "Access denied" });
        }

        const updates = {};
        for (const key of allowedUpdates) {
            if (request.body[key] !== undefined) {
                updates[key] = request.body[key];
            }
        }

        updates.updated_at = Date.now();

        const updatedProfile = await PatientProfile.findOneAndUpdate(
            {user_id}, 
            updates, 
            { new: true, runValidators: true });

        if (!updatedProfile) {
        return reply.code(404).send({ error: "Patient profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
