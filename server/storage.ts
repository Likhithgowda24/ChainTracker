import { type User, type InsertUser, type Product, type Order, type Address } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users, otps, products, orders, addresses } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // OTP
  storeOTP(key: string, code: string, expiresAt: Date): Promise<void>;
  getOTP(key: string): Promise<{ code: string; expiresAt: Date; attempts: number } | undefined>;
  incrementOTPAttempts(key: string): Promise<void>;
  clearOTP(key: string): Promise<void>;
  
  // Products
  getProduct(id: string): Promise<Product | undefined>;
  getProductByProductId(productId: string): Promise<Product | undefined>;
  listProducts(manufacturerId?: string): Promise<Product[]>;
  createProduct(product: any): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  
  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByOrderId(orderId: string): Promise<Order | undefined>;
  listOrdersByCustomer(customerId: string): Promise<Order[]>;
  createOrder(order: any): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  getCustomerDashboardMetrics(customerId: string): Promise<{
    ordersPlaced: number;
    inTransit: number;
    shipped: number;
    delivered: number;
  }>;
  
  // Addresses
  getAddress(id: string): Promise<Address | undefined>;
  listAddressesByUser(userId: string): Promise<Address[]>;
  createAddress(address: any): Promise<Address>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private otps: Map<string, { code: string; expiresAt: Date; attempts: number }> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private addresses: Map<string, Address> = new Map();

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      username: insertUser.username,
      email: insertUser.email,
      passwordHash: insertUser.passwordHash,
      role: insertUser.role,
      phone: insertUser.phone || null,
      avatar: null,
      bio: null,
      verified: false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // OTP
  async storeOTP(key: string, code: string, expiresAt: Date): Promise<void> {
    this.otps.set(key, { code, expiresAt, attempts: 0 });
  }

  async getOTP(key: string): Promise<{ code: string; expiresAt: Date; attempts: number } | undefined> {
    const otp = this.otps.get(key);
    if (!otp || new Date() > otp.expiresAt) {
      this.otps.delete(key);
      return undefined;
    }
    return otp;
  }

  async incrementOTPAttempts(key: string): Promise<void> {
    const otp = this.otps.get(key);
    if (otp) {
      otp.attempts += 1;
    }
  }

  async clearOTP(key: string): Promise<void> {
    this.otps.delete(key);
  }

  // Products
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductByProductId(productId: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find((p) => p.productId === productId);
  }

  async listProducts(manufacturerId?: string): Promise<Product[]> {
    let products = Array.from(this.products.values());
    if (manufacturerId) {
      products = products.filter((p) => p.manufacturerId === manufacturerId);
    }
    return products;
  }

  async createProduct(product: any): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = {
      ...product,
      id,
      createdAt: new Date(),
    } as Product;
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    const updated = { ...product, ...updates };
    this.products.set(id, updated);
    return updated;
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrderByOrderId(orderId: string): Promise<Order | undefined> {
    return Array.from(this.orders.values()).find((o) => o.orderId === orderId);
  }

  async listOrdersByCustomer(customerId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter((o) => o.customerId === customerId);
  }

  async createOrder(order: any): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Order;
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, status, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  async getCustomerDashboardMetrics(customerId: string): Promise<{
    ordersPlaced: number;
    inTransit: number;
    shipped: number;
    delivered: number;
  }> {
    const customerOrders = Array.from(this.orders.values()).filter((o) => o.customerId === customerId);
    return {
      ordersPlaced: customerOrders.length,
      inTransit: customerOrders.filter((o) => o.status === "confirmed").length,
      shipped: customerOrders.filter((o) => o.status === "shipped").length,
      delivered: customerOrders.filter((o) => o.status === "delivered").length,
    };
  }

  // Addresses
  async getAddress(id: string): Promise<Address | undefined> {
    return this.addresses.get(id);
  }

  async listAddressesByUser(userId: string): Promise<Address[]> {
    return Array.from(this.addresses.values()).filter((a) => a.userId === userId);
  }

  async createAddress(address: any): Promise<Address> {
    const id = randomUUID();
    const newAddress: Address = {
      ...address,
      id,
      createdAt: new Date(),
    } as Address;
    this.addresses.set(id, newAddress);
    return newAddress;
  }
}

export class DbStorage implements IStorage {
  private db;

  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(pool);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await this.db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  // OTP
  async storeOTP(email: string, code: string, expiresAt: Date): Promise<void> {
    await this.db.insert(otps).values({
      email,
      code,
      expiresAt,
      attempts: 0,
    });
  }

  async getOTP(email: string): Promise<{ code: string; expiresAt: Date; attempts: number } | undefined> {
    const result = await this.db.select().from(otps).where(eq(otps.email, email)).orderBy(desc(otps.createdAt)).limit(1);
    if (!result[0]) return undefined;
    return {
      code: result[0].code,
      expiresAt: result[0].expiresAt,
      attempts: result[0].attempts || 0,
    };
  }

  async incrementOTPAttempts(email: string): Promise<void> {
    const existing = await this.db.select().from(otps).where(eq(otps.email, email)).limit(1);
    if (existing[0]) {
      await this.db.update(otps).set({ attempts: (existing[0].attempts || 0) + 1 }).where(eq(otps.email, email));
    }
  }

  async clearOTP(email: string): Promise<void> {
    await this.db.delete(otps).where(eq(otps.email, email));
  }

  // Products
  async getProduct(id: string): Promise<Product | undefined> {
    const result = await this.db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0];
  }

  async getProductByProductId(productId: string): Promise<Product | undefined> {
    const result = await this.db.select().from(products).where(eq(products.productId, productId)).limit(1);
    return result[0];
  }

  async listProducts(manufacturerId?: string): Promise<Product[]> {
    if (manufacturerId) {
      return await this.db.select().from(products).where(eq(products.manufacturerId, manufacturerId));
    }
    return await this.db.select().from(products);
  }

  async createProduct(product: any): Promise<Product> {
    const result = await this.db.insert(products).values(product).returning();
    return result[0];
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const result = await this.db.update(products).set(updates).where(eq(products.id, id)).returning();
    return result[0];
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    const result = await this.db.select().from(orders).where(eq(orders.id, id)).limit(1);
    return result[0];
  }

  async getOrderByOrderId(orderId: string): Promise<Order | undefined> {
    const result = await this.db.select().from(orders).where(eq(orders.orderId, orderId)).limit(1);
    return result[0];
  }

  async listOrdersByCustomer(customerId: string): Promise<Order[]> {
    return await this.db.select().from(orders).where(eq(orders.customerId, customerId));
  }

  async createOrder(order: any): Promise<Order> {
    const result = await this.db.insert(orders).values(order).returning();
    return result[0];
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const result = await this.db.update(orders).set({ status: status as any }).where(eq(orders.id, id)).returning();
    return result[0];
  }

  async getCustomerDashboardMetrics(customerId: string): Promise<{
    ordersPlaced: number;
    inTransit: number;
    shipped: number;
    delivered: number;
  }> {
    const customerOrders = await this.db.select().from(orders).where(eq(orders.customerId, customerId));
    
    return {
      ordersPlaced: customerOrders.length,
      inTransit: customerOrders.filter((o) => o.status === "confirmed").length,
      shipped: customerOrders.filter((o) => o.status === "shipped").length,
      delivered: customerOrders.filter((o) => o.status === "delivered").length,
    };
  }

  // Addresses
  async getAddress(id: string): Promise<Address | undefined> {
    const result = await this.db.select().from(addresses).where(eq(addresses.id, id)).limit(1);
    return result[0];
  }

  async listAddressesByUser(userId: string): Promise<Address[]> {
    return await this.db.select().from(addresses).where(eq(addresses.userId, userId));
  }

  async createAddress(address: any): Promise<Address> {
    const result = await this.db.insert(addresses).values(address).returning();
    return result[0];
  }
}

export const storage = new DbStorage();
