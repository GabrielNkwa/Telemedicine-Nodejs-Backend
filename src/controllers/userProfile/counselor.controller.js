import CounselorProfile from "../../models/userProfiles/counselorProfile.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

// Create counselor profile
export async function createCounselorProfile(request, reply) {
    try {
        const {
            user_id,
            license_number,
            license_type,
            license_expiry_date,
            specializations,
            approach_methods,
            years_of_experience,
            treats_age_groups,
            consultation_fee,
            consultation_duration_minutes,
            languages_spoken,
        } = request.body;

        // Required field validation
        if (!user_id || !license_number || !license_type || !license_expiry_date || !years_of_experience || !consultation_fee) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        const newProfile = new CounselorProfile({
            user_id,
            license_number,
            license_type,
            license_expiry_date,
            specializations,
            approach_methods,
            years_of_experience,
            treats_age_groups,
            consultation_fee,
            consultation_duration_minutes,
            languages_spoken,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

//get all counselors
export async function getCounselorsProfile(request, reply) {
    try {
        const profiles = await CounselorProfile.find({ credentials_verified: true});

        if (!profiles || profiles.length === 0) {
            return reply.code(404).send({ error: "Counselors not found" });
        }

        return profiles;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get counselor profile by user_id
export async function getCounselorProfile(request, reply) {
    try {
        const { userId } = request.params;
        const profile = await CounselorProfile.findOne({ user_id: userId, credentials_verified: true });

        if (!profile) {
            return reply.code(404).send({ error: "Counselor profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update counselor profile (safe fields only)
export async function updateCounselorProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "specializations",
            "approach_methods",
            "years_of_experience",
            "treats_age_groups",
            "consultation_fee",
            "consultation_duration_minutes",
            "languages_spoken"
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

        const updatedProfile = await CounselorProfile.findOneAndUpdate({user_id}, updates, { new: true });

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Counselor profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify counselor credentials (restricted to admins)
export async function verifyCounselorProfile(request, reply) {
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

        const updatedProfile = await CounselorProfile.findOneAndUpdate(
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
        return reply.code(404).send({ error: "Counselor profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
