import DoctorProfile from "../../models/userProfiles/doctorProfile.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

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
        const profile = await DoctorProfile.find({ credentials_verified: true });

        if (!profile || profile.length === 0) {
            return reply.code(404).send({ error: "Doctors profiles not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get doctor profile by user_id
export async function getDoctorProfile(request, reply) {
    try {
        const { userId } = request.params;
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
        const admin = await AdminProfile.findOne({ user_id: userId });
        
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("verify_users_profile")) {
            return reply.code(403).send({ error: "You are not authorized to verify users profile." });
        }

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
