// src/routes/index.routes.js

// User and Authentication Routes
import userRoutes from './users/user.routes.js';
import userRoleRoutes from './users/userRole.routes.js';
import userProfileRoutes from './users/userProfile.routes.js';
import googleAuthRoutes from './google/google.routes.js';
import appleAuthRoutes from './apple/apple.route.js';
import doctorRoutes from './doctors/doctor.routes.js';

// Communication Routes
import emailRoutes from './email/email.routes.js';
import smsRoutes from './sms/sms.routes.js';

// Organization Routes
import organizationRoutes from './organizations/organization.route.js';
import organizationDepartmentRoutes from './organizations/orgDepartent.routes.js';
import organizationMemberRoutes from './organizations/orgMembers.routes.js';
import orgDeliveryFeeRoutes from './organizations/orgDeliveryFee.routes.js';

// User's Profile Routes
import doctorProfileRoutes from './userProfiles/doctorProfile.routes.js';
import counselorProfileRoutes from './userProfiles/counselorProfile.routes.js';
import nurseProfileRoutes from "./userProfiles/nurseProfile.routes.js"
import patientProfileRoutes from "./userProfiles/patientProfile.routes.js"
import pharmacistProfileRoutes from "./userProfiles/pharmacistProfile.routes.js"
import socialWorkerProfileRoutes from "./userProfiles/socialWorkerProfile.routes.js"
import adminProfileRoutes from "./userProfiles/adminProfile.routes.js"

// Appointment Routes
import appointmentRoutes from './appointments/appointments.routes.js';

// Consent Records and Log Routes
import dataAccessLogRoutes from './auditAndCompliance/dataAccessLogs.routes.js';
import consentRecordsRoutes from './auditAndCompliance/consentRecord.routes.js'
import auditLogRoutes from './auditAndCompliance/auditLogs.routes.js'

// Medication Routes
import medicationRoutes from './presAndMeds/medications.routes.js'
import medicationInventoryRoutes from './presAndMeds/medicationsInv.routes.js';

// Prescription Routes
import prescriptionRoutes from './presAndMeds/prescriptions.routes.js';
import prescriptionItemRoutes from './presAndMeds/presItem.routes.js'

// System Configuration and Settings Routes
import sysSetAndConfigRoutes from './systemConfiguration/systemSetAndConfig.routes.js';

// Insurance routes
import patientInsuranceRoutes from './insurance/patientIns.routes.js';
import insuranceProviderRoutes from './insurance/insuranceProvider.routes.js';
import insuranceClaimRoutes from './insurance/insuranceClaim.routes.js'

// Cart and Wishlist Routes
import cartRoutes from './cart/cart.routes.js';

// Admin Only Routes
import superAdminRoutes from './admin/superAdmin.routes.js'
import orgPermRoutes from './organizations/orgPermission.routes.js'
import bulkEmailRoutes from './email/bulkEmail.routes.js';

// Orders and Delivery Routes
import checkoutRoutes from './ordersAndDelivery/order.routes.js'
import deliveryRoutes from './ordersAndDelivery/deliveries.routes.js';
import OrderRoutes from './ordersAndDelivery/orderItems.routes.js';

// Platform Config Routes
import platformConfigRoutes from './platform/platform.routes.js';

// Social Media Routes
import communityRoutes from './socialMedia/community.routes.js';

// Support Routes
import suggestionRoutes from './support/suggestImp.routes.js';
import getAnswerRoutes from './support/answers.routes.js'
import contactUsRoutes from './support/contactUs.routes.js'

export default async function registerRoutes(app, redisClient) {
    const prefix = "/api/v1";

    app.register(userRoutes, { prefix, redis: redisClient });
    app.register(userRoleRoutes, { prefix, redis: redisClient });
    app.register(userProfileRoutes, { prefix, redis: redisClient });
    app.register(googleAuthRoutes, { prefix });
    app.register(appleAuthRoutes, { prefix });
    app.register(doctorRoutes, { prefix });
    app.register(emailRoutes, { prefix });
    app.register(smsRoutes, { prefix, redis: redisClient });

    app.register(doctorProfileRoutes, { prefix, redis: redisClient });
    app.register(counselorProfileRoutes, { prefix, redis: redisClient });
    app.register(nurseProfileRoutes, { prefix, redis: redisClient });
    app.register(patientProfileRoutes, { prefix, redis: redisClient })
    app.register(pharmacistProfileRoutes, { prefix, redis: redisClient })
    app.register(socialWorkerProfileRoutes, { prefix, redis: redisClient })
    app.register(adminProfileRoutes, { prefix, redis: redisClient })

    app.register(organizationRoutes, { prefix, redis: redisClient });
    app.register(organizationDepartmentRoutes, { prefix, redis: redisClient });
    app.register(organizationMemberRoutes, { prefix, redis: redisClient });
    app.register(orgPermRoutes, { prefix, redis: redisClient })
    app.register(orgDeliveryFeeRoutes, { prefix, redis: redisClient })

    app.register(appointmentRoutes, { prefix, redis: redisClient })

    app.register(dataAccessLogRoutes, { prefix })
    app.register(consentRecordsRoutes, { prefix, redis: redisClient })
    app.register(auditLogRoutes, { prefix, redis: redisClient })

    app.register(medicationRoutes, { prefix, redis: redisClient })
    app.register(medicationInventoryRoutes, { prefix, redis: redisClient })
    app.register(prescriptionRoutes, { prefix, redis: redisClient })
    app.register(prescriptionItemRoutes, { prefix, redis: redisClient })

    app.register(sysSetAndConfigRoutes, { prefix, redis: redisClient })

    app.register(suggestionRoutes, { prefix, redis: redisClient })
    app.register(getAnswerRoutes, { prefix, redis: redisClient })
    app.register(contactUsRoutes, { prefix, redis: redisClient })

    app.register(patientInsuranceRoutes, { prefix, redis: redisClient })
    app.register(insuranceProviderRoutes, { prefix, redis: redisClient })
    app.register(insuranceClaimRoutes, { prefix, redis: redisClient })

    app.register(platformConfigRoutes, { prefix, redis: redisClient })
    app.register(communityRoutes, { prefix, redis: redisClient })
    app.register(cartRoutes, { prefix, redis: redisClient })
    app.register(OrderRoutes, { prefix })
    app.register(checkoutRoutes, { prefix, redis: redisClient })
    app.register(deliveryRoutes, { prefix })

    app.register(superAdminRoutes, { prefix, redis: redisClient })
    app.register(bulkEmailRoutes, { prefix })
}
