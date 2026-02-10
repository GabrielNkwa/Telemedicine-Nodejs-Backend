import SocialWorkerProfile from "../../models/userProfiles/socialworkerProfile.model.js";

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

// Get social worker profile by user_id
export async function getSocialWorkerProfile(request, reply) {
    try {
        const { userId } = request.params;
        const profile = await SocialWorkerProfile.findOne({ user_id: userId })
        .populate("organization_id");

        if (!profile) {
            return reply.code(404).send({ error: "Social worker profile not found" });
        }

        return reply.send(profile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update social worker profile (safe fields only)
export async function updateSocialWorkerProfile(request, reply) {
    try {
        const { profileId } = request.params;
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

        const updates = {};
        for (const key of allowedUpdates) {
            if (request.body[key] !== undefined) {
                updates[key] = request.body[key];
            }
        }

        updates.updated_at = Date.now();

        const updatedProfile = await SocialWorkerProfile.findByIdAndUpdate(profileId, updates, { new: true });

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Social worker profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
