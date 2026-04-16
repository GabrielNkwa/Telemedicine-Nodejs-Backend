// src/controllers/doctors/doctor.controller.js
import User from "../../models/users/user.model.js";
import UserRole from "../../models/users/userRole.model.js";
import DoctorProfile from "../../models/userProfiles/doctorProfile.model.js";

export const registerDoctor = async (request, reply) => {
    try {
        const {
            email,
            password,
            specialization,
            license_number,
            license_issuing_authority,
            license_expiry_date,
            years_of_experience,
            consultation_fee,
            // ... other doctor profile fields
        } = request.body;

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return reply.code(409).send({
                success: false,
                message: "User with this email already exists."
            });
        }

        // 2. Hash password
        const password_hash = await request.server.bcrypt.hash(password);

        // 3. Create new User
        const newUser = await User.create({
            email,
            password_hash,
            account_status: "pending_verification", // Doctors require approval
            auth_provider: "local",
        });

        // 4. Create UserRole for doctor (pending approval)
        await UserRole.create({
            user_id: newUser._id,
            role_type: "doctor",
            role_status: "pending_approval",
            is_primary_role: true, // Assuming doctor is the primary role for this registration
        });

        // 5. Create DoctorProfile
        await DoctorProfile.create({
            user_id: newUser._id,
            specialization,
            license_number,
            license_issuing_authority,
            license_expiry_date,
            years_of_experience,
            consultation_fee,
            // ... map other doctor profile fields
            credentials_verified: false, // Will be set to true after admin approval
        });

        reply.code(201).send({
            success: true,
            message: "Doctor registration successful. Awaiting admin approval.",
            user: {
                id: newUser._id,
                email: newUser.email,
                account_status: newUser.account_status,
            },
        });

    } catch (error) {
        request.log.error(`Doctor registration error: ${error.message}`);
        reply.code(500).send({
            success: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};
