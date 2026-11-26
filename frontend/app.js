import { createApiClient } from './shared/api-client.js';
import { mountCustomerApp } from './shared/customer-app.js';

const api = createApiClient();
mountCustomerApp({ api, root: document.querySelector('main') });
