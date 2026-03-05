import NurseProfile from "../../models/userProfiles/nurseProfile.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

// Create nurse profile
export async function createNurseProfile(request, reply) {
    try {
        const {
            license_number,
            license_type,
            license_expiry_date,
            specializations,
            years_of_experience,
            certifications,
            works_under_doctor_id,
        } = request.body;
        const user_id = request.user._id;

        // Required field validation
        if (!user_id || !license_number || !license_type || !license_expiry_date || !years_of_experience) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        const newProfile = new NurseProfile({
            user_id,
            license_number,
            license_type,
            license_expiry_date,
            specializations,
            years_of_experience,
            certifications,
            works_under_doctor_id,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get nurses profiles 
export async function getNursesProfile(request, reply) {
    try {
        const profiles = await NurseProfile.find({ credentials_verified: true })

        if (!profiles || profiles.length === 0) {
            return reply.code(404).send({ error: "Nurses profile not found" });
        }

        return profiles;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}


// Get nurse profile by user_id
export async function getNurseProfile(request, reply) {
    try {
        const { userId } = request.params;
        const profile = await NurseProfile.findOne({ user_id: userId, credentials_verified: true }).populate("works_under_doctor_id");

        if (!profile) {
            return reply.code(404).send({ error: "Nurse profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update nurse profile (safe fields only)
export async function updateNurseProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "specializations",
            "years_of_experience",
            "certifications",
            "works_under_doctor_id"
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

        const updatedProfile = await NurseProfile.findOneAndUpdate({user_id}, updates, { new: true });

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Nurse profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify nurse credentials (restricted to admins)
export async function verifyNurseProfile(request, reply) {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("verify_users_profile")) {
            return reply.code(403).send({ error: "You are not authorized to verify users profile." });
        }

        const { user_id } = request.params;
        const verified_by = userId;

        const updatedProfile = await NurseProfile.findOneAndUpdate(
        {user_id},
        {
            credentials_verified: true,
            verified_by,
            verified_at: new Date(),
            updated_at: Date.now(),
        },
        { new: true }
        );

        if (!updatedProfile) {
        return reply.code(404).send({ error: "Nurse profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
