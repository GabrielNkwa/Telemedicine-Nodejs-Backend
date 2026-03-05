import PharmacistProfile from "../../models/userProfiles/pharmacistProfile.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";

// Create pharmacist profile
export async function createPharmacistProfile(request, reply) {
    try {
        const {
            user_id,
            license_number,
            license_expiry_date,
            pharmacy_organization_id,
            specializations,
            years_of_experience,
            certifications,
            can_prescribe,
        } = request.body;

        // Required field validation
        if (!user_id || !license_number || !license_expiry_date || !pharmacy_organization_id || !years_of_experience) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        const newProfile = new PharmacistProfile({
            user_id,
            license_number,
            license_expiry_date,
            pharmacy_organization_id,
            specializations,
            years_of_experience,
            certifications,
            can_prescribe,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get pharmacists profiles 
export async function getPharmacistsProfile(request, reply) {
    try {
        const profiles = await PharmacistProfile.find({ credentials_verified :true })
    
        if (!profiles || profiles.length === 0) {
        return reply.code(404).send({ error: "Pharmacists profiles not found" });
        }

        return profiles;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get pharmacist profile by user_id
export async function getPharmacistProfile(request, reply) {
    try {
        const { userId } = request.params;
        const profile = await PharmacistProfile.findOne({ user_id: userId, credentials_verified :true })
        .populate("pharmacy_organization_id");

        if (!profile) {
        return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return profile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update pharmacist profile (safe fields only)
export async function updatePharmacistProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "specializations",
            "years_of_experience",
            "certifications",
            "can_prescribe"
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

        const updatedProfile = await PharmacistProfile.findOneAndUpdate(user_id, updates, { new: true });

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify pharmacist credentials (restricted to admins)
export async function verifyPharmacistProfile(request, reply) {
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

        const updatedProfile = await PharmacistProfile.findOneAndUpdate(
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
            return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return reply.send(updatedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
