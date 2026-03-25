import CounselorProfile from "../../models/userProfiles/counselorProfile.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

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
        return savedProfile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get all counselors with pagination
export async function getCounselorsProfile(request, reply) {
    try {
        const { page = 1, limit = 10 } = request.query || {};
        const parsedPage = Number.parseInt(page, 10);
        const parsedLimit = Number.parseInt(limit, 10);
        const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
        const limitPerPage = Number.isFinite(parsedLimit)
            ? Math.min(Math.max(parsedLimit, 1), 100)
            : 10;
        const skip = (currentPage - 1) * limitPerPage;

        // Count total
        const totalProfiles = await CounselorProfile.countDocuments({ credentials_verified: true });

        // Fetch with pagination
        const profiles = await CounselorProfile.find({ credentials_verified: true })
            .skip(skip)
            .limit(limitPerPage)
            .sort({ created_at: -1 });

        if (!profiles || profiles.length === 0) {
        return reply.code(404).send({ error: "Counselors not found" });
        }

        const totalPages = Math.ceil(totalProfiles / limitPerPage);

        const data = {
            data: profiles,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalProfiles,
                totalPages,
                nextPage: currentPage < totalPages ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null
            }
        }

        return data
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get counselor profile by user_id
export async function getCounselorProfile(request, reply) {
    try {
        const userId = request.params.user_id;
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

        const updatedProfile = await CounselorProfile.findOneAndUpdate(
            {user_id}, 
            updates, 
            { new: true, runValidators: true }
        );

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Counselor profile not found" });
        }

        return updatedProfile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify counselor credentials (restricted to admins)
export async function verifyCounselorProfile(request, reply) {
    try {
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "verify_users_profile");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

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

        return updatedProfile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
