import { Router } from 'express';
import { requireAuth, authenticate, requireCsrf, requireRole } from '../../middleware/authenticate.js';
import { authRateLimit } from '../../middleware/auth-rate-limit.js';
import { validateRequest } from '../../middleware/validate-request.js';
import * as controller from '../../controllers/business.controller.js';
import {
  bookingCreateSchema, bookingListSchema, bookingStatusSchema, cartItemSchema, cartQuantitySchema,
  categoryCreateSchema, categoryUpdateSchema, enquiryCreateSchema, enquiryListSchema, enquiryStatusSchema,
  idParamSchema, listCatalogSchema, orderListSchema, orderStatusSchema, productCreateSchema, productUpdateSchema,
  paymentRefundSimulationSchema, paymentSimulationSchema, workspaceAvailabilitySchema, workspaceCreateSchema, workspaceUpdateSchema,
} from '../../validation/business.schemas.js';

export const businessRouter = Router();
businessRouter.use(authenticate);
const staff = requireRole('STAFF', 'ADMINISTRATOR');
const admin = requireRole('ADMINISTRATOR');
const customer = requireAuth;
const csrf = requireCsrf;

businessRouter.get('/categories', controller.categories);
businessRouter.post('/categories', customer, csrf, admin, validateRequest(categoryCreateSchema), controller.createCategory);
businessRouter.patch('/categories/:id', customer, csrf, admin, validateRequest(categoryUpdateSchema), controller.updateCategory);

businessRouter.get('/products', validateRequest(listCatalogSchema), controller.products);
businessRouter.get('/products/:id', validateRequest(idParamSchema), controller.product);
businessRouter.post('/products', customer, csrf, admin, validateRequest(productCreateSchema), controller.createProduct);
businessRouter.patch('/products/:id', customer, csrf, admin, validateRequest(productUpdateSchema), controller.updateProduct);

businessRouter.get('/workspaces', controller.workspaces);
businessRouter.get('/workspaces/availability', validateRequest(workspaceAvailabilitySchema), controller.workspaceAvailability);
businessRouter.post('/workspaces', customer, csrf, staff, validateRequest(workspaceCreateSchema), controller.createWorkspace);
businessRouter.patch('/workspaces/:id', customer, csrf, staff, validateRequest(workspaceUpdateSchema), controller.updateWorkspace);

businessRouter.get('/bookings', customer, validateRequest(bookingListSchema), controller.bookings);
businessRouter.get('/bookings/manage', customer, staff, validateRequest(bookingListSchema), controller.allBookings);
businessRouter.post('/bookings', customer, csrf, authRateLimit({ limit: 10 }), validateRequest(bookingCreateSchema), controller.createBooking);
businessRouter.patch('/bookings/:id/cancel', customer, csrf, validateRequest(idParamSchema), controller.cancelBooking);
businessRouter.patch('/bookings/:id/status', customer, csrf, staff, validateRequest(bookingStatusSchema), controller.setBookingStatus);

businessRouter.get('/cart', customer, controller.cart);
businessRouter.post('/cart/items', customer, csrf, validateRequest(cartItemSchema), controller.addCartItem);
businessRouter.patch('/cart/items/:id', customer, csrf, validateRequest(cartQuantitySchema), controller.setCartQuantity);
businessRouter.delete('/cart/items/:id', customer, csrf, validateRequest(idParamSchema), controller.removeCartItem);
businessRouter.delete('/cart', customer, csrf, controller.clearCart);

businessRouter.post('/orders', customer, csrf, controller.createOrder);
businessRouter.get('/orders', customer, validateRequest(orderListSchema), controller.orders);
businessRouter.get('/orders/manage', customer, staff, validateRequest(orderListSchema), controller.allOrders);
businessRouter.get('/orders/:id', customer, validateRequest(idParamSchema), controller.order);
businessRouter.patch('/orders/:id/status', customer, csrf, staff, validateRequest(orderStatusSchema), controller.setOrderStatus);
businessRouter.post('/orders/:id/payments', customer, csrf, validateRequest(idParamSchema), controller.initiatePayment);
businessRouter.get('/orders/:id/payments', customer, validateRequest(idParamSchema), controller.payments);
businessRouter.post('/orders/:orderId/payments/:paymentId/dev-result', customer, csrf, validateRequest(paymentSimulationSchema), controller.simulatePaymentResult);
businessRouter.post('/orders/:orderId/payments/:paymentId/dev-refund', customer, csrf, staff, validateRequest(paymentRefundSimulationSchema), controller.simulatePaymentRefund);

businessRouter.post('/contact', csrf, authRateLimit({ limit: 5 }), validateRequest(enquiryCreateSchema), controller.createEnquiry);
businessRouter.get('/contact/manage', customer, staff, validateRequest(enquiryListSchema), controller.enquiries);
businessRouter.patch('/contact/:id/status', customer, csrf, staff, validateRequest(enquiryStatusSchema), controller.setEnquiryStatus);
