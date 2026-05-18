// seed.js
import 'dotenv/config';
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./src/models/users/user.model.js";
import UserRole from "./src/models/users/userRole.model.js";
import AdminProfile from "./src/models/userProfiles/adminProfile.model.js";
import AdminPermission from "./src/models/admin/adminPerm.model.js";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@marcusina.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "adminpassword123";
const MONGO_URI = process.env.MONGODB_CON_STRING;

const defaultPermissions = [
  { key: "view_app_permissions", description: "Allows viewing global application permissions" },
  { key: "create_app_permissions", description: "Allows creating new global application permissions" },
  { key: "update_app_permissions", description: "Allows updating global application permissions" },
  { key: "delete_app_permissions", description: "Allows deleting global application permissions" },
  { key: "create_system_setting", description: "Allows creating global system settings" },
  { key: "update_system_setting", description: "Allows updating global system settings" },
  { key: "view_system_setting", description: "Allows viewing global system settings" },
  { key: "manage_feature_flags", description: "Allows managing feature flags" }
];

async function seed() {
  try {
    if (!MONGO_URI) throw new Error("MONGODB_CON_STRING not found in .env");

    console.log("Connecting to database...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected successfully.");

    // 1. Seed Permissions
    console.log("Seeding default permissions...");
    const permissionKeys = [];
    for (const perm of defaultPermissions) {
      const exists = await AdminPermission.findOne({ key: perm.key });
      if (!exists) {
        await AdminPermission.create(perm);
        console.log(`Created permission: ${perm.key}`);
      }
      permissionKeys.push(perm.key);
    }

    // 2. Create Super Admin
    console.log(`Checking for Super Admin: ${ADMIN_EMAIL}`);
    let user = await User.findOne({ email: ADMIN_EMAIL });
    
    if (!user) {
      const password_hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      user = await User.create({
        email: ADMIN_EMAIL,
        password_hash,
        is_email_verified: true,
        account_status: "active",
        auth_provider: "local"
      });
      console.log(`Created User: ${ADMIN_EMAIL}`);
    } else {
      user.account_status = "active";
      user.is_email_verified = true;
      await user.save();
      console.log(`User ${ADMIN_EMAIL} already exists, ensured it is active and verified.`);
    }

    // 3. Assign Admin Role
    let role = await UserRole.findOne({ user_id: user._id, role_type: "admin" });
    if (!role) {
      role = await UserRole.create({
        user_id: user._id,
        role_type: "admin",
        role_status: "active",
        is_primary_role: true,
        approved_at: new Date()
      });
      console.log("Assigned 'admin' role to user.");
    }

    // 4. Create Admin Profile
    let profile = await AdminProfile.findOne({ user_id: user._id });
    if (!profile) {
      profile = await AdminProfile.create({
        user_id: user._id,
        admin_level: "super_admin",
        permissions: permissionKeys,
        credentials_verified: true
      });
      console.log("Created 'super_admin' profile with all permissions.");
    } else {
      profile.admin_level = "super_admin";
      profile.permissions = permissionKeys;
      profile.credentials_verified = true;
      await profile.save();
      console.log("Updated existing admin profile with all permissions.");
    }

    console.log("\n=================================================");
    console.log("SEEDING COMPLETED SUCCESSFULLY!");
    console.log(`Admin Email: ${ADMIN_EMAIL}`);
    console.log(`Admin Password: ${ADMIN_PASSWORD}`);
    console.log("=================================================\n");

    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
