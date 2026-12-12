import fs from 'fs';
import path from 'path';

export interface User {
  name: string;
  email: string;
  phone: string;
  password: string;
}

const USER_FILE = path.join(__dirname, '..', 'test-data', 'user.json');

/** A new, unique user so that registration never clashes with an earlier run. */
export function createUser(): User {
  const id = Date.now().toString();
  return {
    name: 'Test User',
    email: `tmcart.user.${id}@example.com`,
    phone: `9${id.slice(-9)}`,
    password: 'Test@12345',
  };
}

export function saveUser(user: User): void {
  fs.mkdirSync(path.dirname(USER_FILE), { recursive: true });
  fs.writeFileSync(USER_FILE, JSON.stringify(user, null, 2));
}

export function readUser(): User {
  if (!fs.existsSync(USER_FILE)) {
    throw new Error('No registered user found. Run the register spec first: npm run test:register');
  }
  return JSON.parse(fs.readFileSync(USER_FILE, 'utf-8')) as User;
}

export const products = {
  cartItem: 'Apple',
  wishlistItem: 'Onion',
  quantity: 5,
};

export const shippingAddress = {
  country: 'India',
  state: 'Kerala',
  city: 'Kochi',
  address: '12 MG Road',
  zipCode: '682016',
};
