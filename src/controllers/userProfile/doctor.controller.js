import DoctorProfile from "../../models/userProfiles/doctorProfile.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// Create doctor profile
export async function createDoctorProfile(request, reply) {
    try {
        const {
            specialization,
            subspecialties,
            license_number,
            license_issuing_authority,
            license_expiry_date,
            years_of_experience,
            medical_school,
            residency_program,
            board_certifications,
            hospital_affiliations,
            consultation_fee,
            consultation_duration_minutes,
            languages_spoken,
            accepts_insurance,
            insurance_networks,
            bio_professional,
        } = request.body;
        const user_id = request.user._id;

        if ( !user_id || !specialization || !license_number || !license_issuing_authority || !license_expiry_date || !years_of_experience || !consultation_fee) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        const newProfile = new DoctorProfile({
            user_id,
            specialization,
            subspecialties,
            license_number,
            license_issuing_authority,
            license_expiry_date,
            years_of_experience,
            medical_school,
            residency_program,
            board_certifications,
            hospital_affiliations,
            consultation_fee,
            consultation_duration_minutes,
            languages_spoken,
            accepts_insurance,
            insurance_networks,
            bio_professional,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

//get all doctors profiles
export async function getDoctorsProfile(request, reply) {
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
        const totalProfiles = await DoctorProfile.countDocuments({ credentials_verified: true });
        
        const profiles = await DoctorProfile.find({ credentials_verified: true })
            .skip(skip)
            .limit(limitPerPage)
            .sort({ created_at: -1 });

        if (!profiles || profiles.length === 0) {
            return reply.code(404).send({ error: "Doctors profiles not found" });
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

// Get doctor profile by user_id
export async function getDoctorProfile(request, reply) {
    try {
        const userId = request.params.user_id;
        const profile = await DoctorProfile.findOne({ user_id: userId, credentials_verified: true });

        if (!profile) {
            return reply.code(404).send({ error: "Doctor profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update doctor profile
export async function updateDoctorProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "specialization",
            "subspecialties",
            "years_of_experience",
            "medical_school",
            "residency_program",
            "board_certifications",
            "hospital_affiliations",
            "consultation_fee",
            "consultation_duration_minutes",
            "languages_spoken",
            "accepts_insurance",
            "insurance_networks",
            "bio_professional",
            "availability_schedule",
            "is_accepting_patients"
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

        const updatedProfile = await DoctorProfile.findOneAndUpdate(
            { user_id: request.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Doctor profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify doctor credentials
export async function verifyDoctorProfile(request, reply) {
    try {
        
        const userId = request.user._id;
        
        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "verify_users_profile");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const { user_id } = request.params;
        const verified_by = userId;

        const updatedProfile = await DoctorProfile.findOneAndUpdate(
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
            return reply.code(404).send({ error: "Doctor profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
