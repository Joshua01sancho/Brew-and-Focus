import { env } from '../config/env.js';
import * as service from '../services/business.service.js';

const query = (response) => response.locals.validated.query;
const body = (response) => response.locals.validated.body;
const id = (request, response) => response.locals.validated.params.id;
const staff = (request) => request.auth.user.roles.some((role) => ['STAFF', 'ADMINISTRATOR'].includes(role));
const send = (response, data, status = 200) => response.status(status).json(data);

export async function categories(request, response) { return send(response, { items: await service.listCategories() }); }
export async function createCategory(request, response) { return send(response, { item: await service.createCategory(body(response)) }, 201); }
export async function updateCategory(request, response) { return send(response, { item: await service.updateCategory(id(request, response), body(response)) }); }
export async function products(request, response) { return send(response, await service.listProducts(query(response))); }
export async function product(request, response) { return send(response, { item: await service.getProduct(id(request, response)) }); }
export async function createProduct(request, response) { return send(response, { item: await service.createProduct(body(response)) }, 201); }
export async function updateProduct(request, response) { return send(response, { item: await service.updateProduct(id(request, response), body(response)) }); }
export async function workspaces(request, response) { return send(response, { items: await service.listWorkspaces() }); }
export async function workspaceAvailability(request, response) { const { startsAt, endsAt } = query(response); return send(response, { items: await service.findAvailableWorkspaces(startsAt, endsAt), startsAt, endsAt }); }
export async function createWorkspace(request, response) { return send(response, { item: await service.createWorkspace(body(response)) }, 201); }
export async function updateWorkspace(request, response) { return send(response, { item: await service.updateWorkspace(id(request, response), body(response)) }); }
export async function bookings(request, response) { return send(response, await service.listBookings({ ...query(response), userId: request.auth.user.id })); }
export async function allBookings(request, response) { return send(response, await service.listBookings({ ...query(response), staff: true })); }
export async function createBooking(request, response) { return send(response, { item: await service.createBooking(request.auth.user.id, body(response)) }, 201); }
export async function cancelBooking(request, response) { return send(response, { item: await service.cancelBooking(id(request, response), request.auth.user.id) }); }
export async function setBookingStatus(request, response) { return send(response, { item: await service.setBookingStatus(id(request, response), body(response).status) }); }
export async function cart(request, response) { return send(response, await service.getCart(request.auth.user.id)); }
export async function addCartItem(request, response) { await service.addCartItem(request.auth.user.id, body(response)); return send(response, await service.getCart(request.auth.user.id), 201); }
export async function setCartQuantity(request, response) { await service.setCartQuantity(request.auth.user.id, id(request, response), body(response).quantity); return send(response, await service.getCart(request.auth.user.id)); }
export async function removeCartItem(request, response) { await service.removeCartItem(request.auth.user.id, id(request, response)); return response.status(204).end(); }
export async function clearCart(request, response) { await service.clearCart(request.auth.user.id); return response.status(204).end(); }
export async function createOrder(request, response) { return send(response, { item: await service.createOrder(request.auth.user.id) }, 201); }
export async function orders(request, response) { return send(response, await service.listOrders({ ...query(response), userId: request.auth.user.id })); }
export async function allOrders(request, response) { return send(response, await service.listOrders({ ...query(response), staff: true })); }
export async function order(request, response) { return send(response, { item: await service.getOrder(id(request, response), request.auth.user.id, staff(request)) }); }
export async function setOrderStatus(request, response) { return send(response, { item: await service.setOrderStatus(id(request, response), body(response).status) }); }
const paymentMode = () => env.ENABLE_DEV_PAYMENTS ? 'development_simulation' : 'provider_not_configured';
export async function initiatePayment(request, response) { return send(response, { item: await service.initiatePayment(id(request, response), request.auth.user.id), mode: paymentMode() }, 201); }
export async function payments(request, response) { return send(response, { items: await service.listPayments(id(request, response), request.auth.user.id, staff(request)), mode: paymentMode() }); }
export async function simulatePaymentResult(request, response) { const { orderId, paymentId } = response.locals.validated.params; return send(response, { item: await service.simulatePaymentResult(orderId, paymentId, request.auth.user.id, body(response).outcome), mode: 'development_simulation' }); }
export async function simulatePaymentRefund(request, response) { const { orderId, paymentId } = response.locals.validated.params; return send(response, { item: await service.simulatePaymentRefund(orderId, paymentId), mode: 'development_simulation' }); }
export async function createEnquiry(request, response) { return send(response, { item: await service.createEnquiry(body(response), request.auth?.user.id) }, 201); }
export async function enquiries(request, response) { return send(response, await service.listEnquiries(query(response))); }
export async function setEnquiryStatus(request, response) { return send(response, { item: await service.setEnquiryStatus(id(request, response), body(response).status) }); }
