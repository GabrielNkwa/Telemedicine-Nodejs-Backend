// {
//   "organization_id": "6987bdc870cc8b3c3b582999",
//   "user_id": "697b00f47c197b60eeb60b4a",
//   "role_in_organization": "doctor",
//   "permissions": ["view_patients", "update_records"],
//   "employment_type": "full_time",
//   "status": "active"
// }


import OrganizationMember from "../../models/organizations/orgMember.model.js";
import Organization from "../../models/organizations/organization.model.js";

// Create a new member
export const createMember = async (request, reply) => {
    try {
        const userId = request.user._id;
        const { organization_id, user_id, role_in_organization, employment_type, status, permissions } = request.body;

        // Verify organization belongs to the authenticated user
        const organization = await Organization.findOne({ _id: organization_id, created_by: userId });
        if (!organization) {
        return reply.code(403).send({ error: "Not authorized to add members to this organization" });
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
        reply.code(201).send(member);
    } catch (error) {
        reply.code(400).send({ error: error.message });
    }
};

// Get all members of an organization
export const getMembers = async (request, reply) => {
    try {
        const { organization_id } = request.params;
        const userId = request.user._id;

        const organization = await Organization.findOne({ _id: organization_id, created_by: userId });
        if (!organization) {
        return reply.code(403).send({ error: "Not authorized to view members of this organization" });
        }

        const members = await OrganizationMember.find({ organization_id });
        return members;
    } catch (error) {
        reply.code(500).send({ error: error.message });
    }
};

// Get a single member
export const getMemberById = async (request, reply) => {
    try {
        const { id } = request.params;
        const { organization_id } = request.params;
        const userId = request.user._id;

        const organization = await Organization.findOne({ _id: organization_id, created_by: userId });
        if (!organization) {
        return reply.code(403).send({ error: "Not authorized to view members of this organization" });
        }
        
        const member = await OrganizationMember
            .findOne({ _id: id, organization_id })
            .populate("user_id", "name email");

        if (!member) {
        return reply.code(404).send({ error: "Member not found" });
        }

        return member;
    } catch (error) {
        reply.code(500).send({ error: error.message });
    }
};

// Update a member
export const updateMember = async (request, reply) => {
    try {
        const { id } = request.params;
        const data = request.body;
        const { organization_id } = request.params;
        const userId = request.user._id;

        const organization = await Organization.findOne({ _id: organization_id, created_by: userId });
        if (!organization) {
        return reply.code(403).send({ error: "Not authorized to update members of this organization" });
        }

        const updatedMember = await OrganizationMember.findOneAndUpdate(
            { _id: id, organization_id },
            data,
            { new: true, runValidators: true }
        );

        if (!updatedMember) {
        return reply.code(404).send({ error: "Member not found" });
        }

        reply.send(updatedMember);
    } catch (error) {
        reply.code(400).send({ error: error.message });
    }
};

// Delete a member
export const deleteMember = async (request, reply) => {
    try {
        const { id } = request.params;
        const { organization_id } = request.params;
        const userId = request.user._id;

        const organization = await Organization.findOne({ _id: organization_id, created_by: userId });
        if (!organization) {
        return reply.code(403).send({ error: "Not authorized to delete members of this organization" });
        }

        const deletedMember = await OrganizationMember.findOneAndDelete({ _id: id, organization_id });

        if (!deletedMember) {
        return reply.code(404).send({ error: "Member not found" });
        }

        reply.send({ message: "Member deleted successfully" });
    } catch (error) {
        reply.code(500).send({ error: error.message });
    }
};
