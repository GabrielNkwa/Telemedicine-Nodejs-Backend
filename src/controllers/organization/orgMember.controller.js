import { validateOrgPermissions } from "../../utils/orgPermValidator.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import Organization from "../../models/organizations/organization.model.js";

const frontendFields = {
  "organization_id": "6987bdc870cc8b3c3b582999",
  "user_id": "697b00f47c197b60eeb60b4a",
  "role_in_organization": "doctor",
  "permissions": ["view_patients", "update_records"],
  "employment_type": "full_time",
  "status": "active"
}

// Create a new member
export const createMember = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { organization_id } = request.params;
        const { user_id, role_in_organization, employment_type, status, permissions } = request.body;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active"
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("add_org_member")) {
                return reply.code(403).send({ error: "You are not authorized to add members to organization ." });
            }
        }

        const memberExists = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: user_id,
            // status: "active"
        });

        if (memberExists) {
            return reply.code(400).send({ error: "User already a member" })
        }

        const member = new OrganizationMember({
            organization_id,
            user_id,
            role_in_organization,
            employment_type,
            status,
            permissions
        });

        await member.save();
        return reply.code(201).send(member);
    } catch (error) {
        return reply.code(400).send({ error: error.message });
    }
};

// Get all members of an organization
export const getMembers = async (request, reply) => {
    try {
        const { organization_id } = request.params;
        const userId = request.user._id;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active",
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("view_org_members")) {
                return reply.code(403).send({ error: "You are not authorized to view members of the organization." });
            }
        }

        const members = await OrganizationMember.find({ organization_id });
        return members;
    } catch (error) {
        return reply.code(500).send({ error: error.message });
    }
};

// Get a single member
export const getMemberById = async (request, reply) => {
    try {
        const { user_id, organization_id } = request.params;
        const userId = request.user._id;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active",
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("view_org_members")) {
                return reply.code(403).send({ error: "You are not authorized to view members of this organization." });
            }
        }
        
        const member = await OrganizationMember
            .findOne({ user_id: user_id, organization_id })
            .populate("user_id", "name email");

        if (!member) {
        return reply.code(404).send({ error: "Member not found" });
        }

        return member;
    } catch (error) {
        return reply.code(500).send({ error: error.message });
    }
};

// Update a member
export const updateMember = async (request, reply) => {
    try {
        const data = request.body;
        const { organization_id, user_id } = request.params;
        const userId = request.user._id;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active",
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("update_org_member")) {
                return reply.code(403).send({ error: "You are not authorized to update an organization member." });
            }
        }

        const updatedMember = await OrganizationMember.findOneAndUpdate(
            { user_id: user_id, organization_id },
            data,
            { new: true, runValidators: true }
        );

        if (!updatedMember) {
        return reply.code(404).send({ error: "Member not found" });
        }

        return reply.send(updatedMember);
    } catch (error) {
        return reply.code(400).send({ error: error.message });
    }
};

// Delete a member
export const deleteMember = async (request, reply) => {
    try {
        const { organization_id, user_id } = request.params;
        const userId = request.user._id;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active",
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("delete_org_member")) {
                return reply.code(403).send({ error: "You are not authorized to delete a member of this organization ." });
            }
        }

        const deletedMember = await OrganizationMember.findOneAndDelete({ 
            user_id: user_id, 
            organization_id 
        });

        if (!deletedMember) {
        return reply.code(404).send({ error: "Member not found" });
        }

        return reply.send({ message: "Member deleted successfully" });
    } catch (error) {
        return reply.code(500).send({ error: error.message });
    }
};

export const updatePermissions = async (request, reply) => {
  try {
    const userId = request.user._id;
    const { organization_id, user_id } = request.params;
    const { permissions } = request.body;

    // Verify organization belongs to the authenticated user
    const organization = await Organization.findOne({ 
        _id: organization_id, 
        created_by: userId 
    });

    const org_member = await OrganizationMember.findOne({
        organization_id: organization_id,
        user_id: userId,
        status: "active",
    });

    if (!organization) {
        if (!org_member || !org_member.permissions.includes("update_org_member_permissions")) {
            return reply.code(403).send({ error: "You are not authorized to update organization member permissions." });
        }
    }

    if (!Array.isArray(permissions)) {
      return reply.code(400).send({ error: "permissions must be an array" });
    }

    // ✅ Validate incoming permissions against OrgPermission collection
    if (permissions && permissions.length > 0) {
        try {
            await validateOrgPermissions(permissions)
        } catch (error) {
            return reply.code(400).send({ error: error.message });
        }
    }

    const updatedOrgMemberPerm = await OrganizationMember.findOneAndUpdate(
        { organization_id, user_id },
        { $addToSet: { permissions: { $each: permissions } } },
        { new: true }
    );

    if (!updatedOrgMemberPerm) return reply.code(404).send({ error: 'Organization member not found' });
    return reply.send({ message: 'Permissions updated', updatedOrgMemberPerm });
  } catch (err) {
        console.error(err);
        return reply.code(500).send({ error: 'Internal Server Error' });
  }
};

export const removePermissions = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { organization_id, user_id } = request.params;
        const { permissions } = request.body;
        
        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ 
            _id: organization_id, 
            created_by: userId 
        });

        const org_member = await OrganizationMember.findOne({
            organization_id: organization_id,
            user_id: userId,
            status: "active",
        });

        if (!organization) {
            if (!org_member || !org_member.permissions.includes("remove_org_member_permissions")) {
                return reply.code(403).send({ error: "You are not authorized to remove organization member permissions." });
            }
        }

        if (!Array.isArray(permissions)) {
            return reply.code(400).send({ error: "permissions must be an array" });
        }

        // ✅ Validate incoming permissions against OrgPermission collection
        if (permissions && permissions.length > 0) {
            try {
                await validateOrgPermissions(permissions)
            } catch (error) {
                return reply.code(400).send({ error: error.message });
            }
        }

        const removedOrgMemberPerm = await OrganizationMember.findOneAndUpdate(
            { organization_id, user_id },
            { $pullAll: { permissions } },   // ✅ remove one or many
            { new: true }
        );

        if (!removedOrgMemberPerm) return reply.code(404).send({ error: "Organization member not found" });
        return reply.send({ message: "Permissions updated", removedOrgMemberPerm });
    } catch (err) {
        console.error(err);
        return reply.code(500).send({ error: "Internal Server Error" });
    }
};
