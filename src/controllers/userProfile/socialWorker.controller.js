import SocialWorkerProfile from "../../models/userProfiles/socialworkerProfile.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

// Create social worker profile
export async function createSocialWorkerProfile(request, reply) {
    try {
        const {
            user_id,
            license_number,
            license_type,
            areas_of_focus,
            languages_spoken,
            service_regions,
            years_of_experience,
            certifications,
            organization_id,
        } = request.body;

        // Required field validation
        if (!user_id || !years_of_experience) {
            return reply.code(400).send({ error: "user_id and years_of_experience are required" });
        }

        const newProfile = new SocialWorkerProfile({
            user_id,
            license_number,
            license_type,
            areas_of_focus,
            languages_spoken,
            service_regions,
            years_of_experience,
            certifications,
            organization_id,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get socials workers profiles
export async function getSocialWorkersProfile(request, reply) {
    try {
        const profile = await SocialWorkerProfile.findOne({ credentials_verified: true })

        if (!profile) {
            return reply.code(404).send({ error: "Socials workers profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get social worker profile by user_id
export async function getSocialWorkerProfile(request, reply) {
    try {
        const { userId } = request.params;
        const profile = await SocialWorkerProfile.findOne({ user_id: userId, credentials_verified: true })
        .populate("organization_id");

        if (!profile) {
            return reply.code(404).send({ error: "Social worker profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update social worker profile (safe fields only)
export async function updateSocialWorkerProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "license_number",
            "license_type",
            "areas_of_focus",
            "languages_spoken",
            "service_regions",
            "years_of_experience",
            "certifications",
            "organization_id"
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

        const updatedProfile = await SocialWorkerProfile.findOneAndUpdate({user_id}, updates, { new: true });

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Social worker profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify social worker profile credentials (restricted to admins)
export async function verifySocialWorkerProfile(request, reply) {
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

        const updatedProfile = await SocialWorkerProfile.findOneAndUpdate(
        { user_id },
        {
            credentials_verified: true,
            verified_by,
            verified_at: new Date(),
            updated_at: Date.now(),
        },
        { new: true }
        );

        if (!updatedProfile) {
            return reply.code(404).send({ error: "social worker profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}