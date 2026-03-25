import OrgPermission from "../../models/organizations/orgPermission.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"
import Organization from "../../models/organizations/organization.model.js"

// GET org permissions
export const getOrgPermissions = async (request, reply) => {
  try {
    const userId = request.user._id;

    const organization = await Organization.find({ 
      created_by: userId, 
    });
    
    if (organization === 0) {
      return reply.code(403).send({ error: "You are not authorized to view org permissions, try creating an organization." });
    }
  
    const { search, filter, page = 1, limit = 10 } = request.query || {};
    let query = {};

    // Filter by key or description
    if (filter) {
      query.$or = [
        { key: filter },
        { description: filter }
      ];
    }

    // Search (case-insensitive regex)
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      query.$or = [
        ...(query.$or || []),
        { key: searchRegex },
        { description: searchRegex }
      ];
    }

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    const totalPermissions = await OrgPermission.countDocuments(query);

    const permissions = await OrgPermission.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalPermissions / limitPerPage);

    return {
      data: permissions,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalPermissions,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
};

export const getOrgPermissionsWithAdminCheck = async (request, reply) => {
  try {
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "view_org_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const { search, filter, page = 1, limit = 10 } = request.query || {};
    let query = {};

    // Filter by key or description
    if (filter) {
      query.$or = [
        { key: filter },
        { description: filter }
      ];
    }

    // Search (case-insensitive regex)
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      query.$or = [
        ...(query.$or || []),
        { key: searchRegex },
        { description: searchRegex }
      ];
    }

    const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
    const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
    const skip = (currentPage - 1) * limitPerPage;

    const totalPermissions = await OrgPermission.countDocuments(query);

    const permissions = await OrgPermission.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limitPerPage);

    const totalPages = Math.ceil(totalPermissions / limitPerPage);

    return {
      data: permissions,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalPermissions,
        totalPages,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    };
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
};

// CREATE a new org permission
export const createPermission = async (request, reply) => {
  try {
    const { key, description } = request.body;
    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "create_org_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    if (!key) {
      return reply.code(400).send({ error: "Permission key is required" });
    }

    const exists = await OrgPermission.findOne({ key });
    if (exists) {
      return reply.code(409).send({ error: "Permission already exists" });
    }

    const permission = new OrgPermission({ key, description });
    await permission.save();

    reply.code(201).send({ message: "Permission created", permission });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// UPDATE existing org permission
export const updatePermission = async (request, reply) => {
  try {
    const { id } = request.params;
    const { key, description } = request.body;

    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "update_org_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const updated = await OrgPermission.findByIdAndUpdate(
      id,
      { key, description },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission updated", permission: updated });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};

// delete org permissions
export const deletePermission = async (request, reply) => {
  try {
    const { id } = request.params;

    const userId = request.user._id;

    const check = await checkAdminPermission(userId, ["super_admin"], "delete_org_permissions");
    if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

    const deleted = await OrgPermission.findByIdAndDelete(id);

    if (!deleted) {
      return reply.code(404).send({ error: "Permission not found" });
    }

    reply.send({ message: "Permission deleted", permission: deleted });
  } catch (err) {
    console.error(err);
    reply.code(500).send({ error: "Internal Server Error" });
  }
};


