import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear all tables in correct order for FK constraints
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.discountCode.deleteMany();

  // --- Products (18 items) ---
  const products = await Promise.all([
    prisma.product.create({
      data: {
        id: 'prod-0001-0001-0001-000000000001',
        name: 'Industrial Widget Pro',
        description: 'High-performance industrial widget for heavy-duty applications',
        price: 14999,
        sku: 'IND-WGT-PRO-001',
        category: 'industrial',
        stock: 45,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0002-0002-0002-000000000002',
        name: 'Bulk Fastener Kit (500pc)',
        description: 'Assorted industrial fasteners for manufacturing and assembly',
        price: 8999,
        sku: 'IND-FST-BLK-002',
        category: 'industrial',
        stock: 200,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0003-0003-0003-000000000003',
        name: 'Warehouse Shelf Unit - Heavy Duty',
        description: 'Steel warehouse shelving rated for 2000lb per shelf',
        price: 49999,
        sku: 'IND-SHF-HDY-003',
        category: 'industrial',
        stock: 12,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0004-0004-0004-000000000004',
        name: 'Safety Helmet Grade III',
        description: 'OSHA-compliant safety helmet with face shield attachment',
        price: 3499,
        sku: 'SAF-HLM-GR3-004',
        category: 'safety',
        stock: 150,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0005-0005-0005-000000000005',
        name: 'Hydraulic Press Mini',
        description: 'Compact hydraulic press for small-scale manufacturing',
        price: 249900,
        sku: 'IND-HYD-MNI-005',
        category: 'industrial',
        stock: 3,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0006-0006-0006-000000000006',
        name: 'Pallet Jack Standard',
        description: 'Manual pallet jack with 5500lb capacity',
        price: 79900,
        sku: 'IND-PLT-STD-006',
        category: 'industrial',
        stock: 8,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0007-0007-0007-000000000007',
        name: 'Cable Management System',
        description: 'Complete cable routing and management solution for server rooms',
        price: 12999,
        sku: 'OFF-CBL-MGT-007',
        category: 'office',
        stock: 75,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0008-0008-0008-000000000008',
        name: 'Industrial Adhesive (Case of 24)',
        description: 'High-strength industrial adhesive for metal and composite bonding',
        price: 6750,
        sku: 'IND-ADH-CS24-008',
        category: 'industrial',
        stock: 300,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0009-0009-0009-000000000009',
        name: 'Ergonomic Office Chair Pro',
        description: 'Premium ergonomic chair with lumbar support and adjustable armrests',
        price: 44999,
        sku: 'OFF-CHR-ERG-009',
        category: 'office',
        stock: 20,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0010-0010-0010-000000000010',
        name: 'Standing Desk Converter',
        description: 'Sit-to-stand desk converter with dual monitor support',
        price: 29999,
        sku: 'OFF-DSK-STD-010',
        category: 'office',
        stock: 35,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0011-0011-0011-000000000011',
        name: 'Thermal Label Printer',
        description: 'High-speed thermal printer for shipping labels',
        price: 18999,
        sku: 'OFF-PRT-THL-011',
        category: 'office',
        stock: 0,
        isActive: true,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0012-0012-0012-000000000012',
        name: 'Shipping Scale Digital 150lb',
        description: 'Digital shipping scale with USB connectivity',
        price: 12499,
        sku: 'OFF-SCL-DIG-012',
        category: 'office',
        stock: 18,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0013-0013-0013-000000000013',
        name: 'Steel Toe Boot - Premium',
        description: 'Waterproof steel toe work boot with composite shank',
        price: 11999,
        sku: 'SAF-BOT-STL-013',
        category: 'safety',
        stock: 60,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0014-0014-0014-000000000014',
        name: 'Hi-Vis Vest (Pack of 10)',
        description: 'ANSI Class 2 high-visibility safety vests',
        price: 7999,
        sku: 'SAF-VST-HIV-014',
        category: 'safety',
        stock: 100,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0015-0015-0015-000000000015',
        name: 'First Aid Kit Industrial',
        description: 'OSHA-compliant industrial first aid kit for up to 50 people',
        price: 5499,
        sku: 'SAF-FAK-IND-015',
        category: 'safety',
        stock: 2,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0016-0016-0016-000000000016',
        name: 'Power Drill Cordless Set',
        description: 'Professional cordless drill with 2 batteries and charger',
        price: 17999,
        sku: 'TLS-DRL-CRD-016',
        category: 'tools',
        stock: 40,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0017-0017-0017-000000000017',
        name: 'Precision Measuring Kit',
        description: 'Complete precision measuring set with calipers and micrometers',
        price: 9499,
        sku: 'TLS-MSR-PRC-017',
        category: 'tools',
        stock: 25,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-0018-0018-0018-000000000018',
        name: 'Welding Mask Auto-Dark',
        description: 'Auto-darkening welding helmet with adjustable shade range',
        price: 15999,
        sku: 'TLS-WLD-MSK-018',
        category: 'tools',
        stock: 15,
      },
    }),
  ]);

  console.log(`Created ${products.length} products`);

  // --- Customers (8 total) ---
  const hashedPassword = await bcrypt.hash('password123', 10);

  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        id: 'cust-0001-0001-0001-000000000001',
        email: 'admin@mcfadyen.com',
        name: 'Admin User',
        company: 'McFadyen Digital',
        password: hashedPassword,
        role: 'admin',
        tier: 'gold',
        phone: '555-0100',
        address: '100 Commerce Blvd',
        city: 'Boca Raton',
        state: 'FL',
        zipCode: '33431',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0002-0002-0002-000000000002',
        email: 'john@acmemfg.com',
        name: 'John Reynolds',
        company: 'Acme Manufacturing',
        password: hashedPassword,
        role: 'customer',
        tier: 'gold',
        phone: '555-0201',
        address: '200 Factory Lane',
        city: 'Detroit',
        state: 'MI',
        zipCode: '48201',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0003-0003-0003-000000000003',
        email: 'sarah@summitindustrial.com',
        name: 'Sarah Chen',
        company: 'Summit Industrial Supply',
        password: hashedPassword,
        role: 'customer',
        tier: 'silver',
        phone: '555-0302',
        address: '300 Summit Ave',
        city: 'Denver',
        state: 'CO',
        zipCode: '80202',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0004-0004-0004-000000000004',
        email: 'mike@coastallogistics.com',
        name: 'Mike Torres',
        company: 'Coastal Logistics Corp',
        password: hashedPassword,
        role: 'customer',
        tier: 'bronze',
        phone: '555-0403',
        address: '400 Harbor Dr',
        city: 'Long Beach',
        state: 'CA',
        zipCode: '90802',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0005-0005-0005-000000000005',
        email: 'lisa@precisionparts.com',
        name: 'Lisa Park',
        company: 'Precision Parts Inc',
        password: hashedPassword,
        role: 'customer',
        tier: 'gold',
        phone: '555-0504',
        address: '500 Precision Way',
        city: 'Pittsburgh',
        state: 'PA',
        zipCode: '15201',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0006-0006-0006-000000000006',
        email: 'david@metrowarehouse.com',
        name: 'David Kim',
        company: 'Metro Warehouse Solutions',
        password: hashedPassword,
        role: 'customer',
        tier: 'silver',
        phone: '555-0605',
        address: '600 Metro Pkwy',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60601',
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0007-0007-0007-000000000007',
        email: 'tom@oldclient.com',
        name: 'Tom Bradley',
        company: 'Defunct Corp',
        password: hashedPassword,
        role: 'customer',
        tier: 'bronze',
        isActive: false,
      },
    }),
    prisma.customer.create({
      data: {
        id: 'cust-0008-0008-0008-000000000008',
        email: 'anna@newcorp.com',
        name: 'Anna Mueller',
        company: 'NewCorp Ltd',
        password: hashedPassword,
        role: 'customer',
        tier: 'bronze',
        phone: '555-0807',
        address: '800 Startup Row',
        city: 'Austin',
        state: 'TX',
        zipCode: '73301',
      },
    }),
  ]);

  console.log(`Created ${customers.length} customers`);

  // --- Orders (12 total) ---
  // NOTE: Order totals reflect the BUG in calculateOrderTotal:
  // The buggy function sums unitPrice instead of unitPrice * quantity.
  // So total = SUM(item.unitPrice) regardless of quantity.

  // Order 1: Pending, john, 2 items (one with qty 3)
  // Items: 3x Industrial Widget Pro (14999) + 1x Bulk Fastener Kit (8999)
  // Buggy total: 14999 + 8999 = 23998 (correct would be 14999*3 + 8999 = 53996)
  await prisma.order.create({
    data: {
      id: 'ordr-0001-0001-0001-000000000001',
      customerId: 'cust-0002-0002-0002-000000000002', // john
      status: 'pending',
      total: 23998,
      notes: 'Rush order - need by end of week',
      items: {
        create: [
          {
            id: 'item-0001-0001-0001-000000000001',
            productId: 'prod-0001-0001-0001-000000000001',
            quantity: 3,
            unitPrice: 14999,
          },
          {
            id: 'item-0001-0001-0001-000000000002',
            productId: 'prod-0002-0002-0002-000000000002',
            quantity: 1,
            unitPrice: 8999,
          },
        ],
      },
    },
  });

  // Order 2: Pending, sarah, 1 item qty 1 (total correct since qty=1)
  // Items: 1x Ergonomic Office Chair Pro (44999)
  // Buggy total: 44999 (same as correct since qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0002-0002-0002-000000000002',
      customerId: 'cust-0003-0003-0003-000000000003', // sarah
      status: 'pending',
      total: 44999,
      items: {
        create: [
          {
            id: 'item-0002-0002-0002-000000000001',
            productId: 'prod-0009-0009-0009-000000000009',
            quantity: 1,
            unitPrice: 44999,
          },
        ],
      },
    },
  });

  // Order 3: Pending, mike, 3 items various qty
  // Items: 2x Safety Helmet (3499) + 1x Hi-Vis Vest (7999) + 4x Industrial Adhesive (6750)
  // Buggy total: 3499 + 7999 + 6750 = 18248 (correct would be 3499*2 + 7999 + 6750*4 = 41997)
  await prisma.order.create({
    data: {
      id: 'ordr-0003-0003-0003-000000000003',
      customerId: 'cust-0004-0004-0004-000000000004', // mike
      status: 'pending',
      total: 18248,
      notes: 'Deliver to loading dock B',
      items: {
        create: [
          {
            id: 'item-0003-0003-0003-000000000001',
            productId: 'prod-0004-0004-0004-000000000004',
            quantity: 2,
            unitPrice: 3499,
          },
          {
            id: 'item-0003-0003-0003-000000000002',
            productId: 'prod-0014-0014-0014-000000000014',
            quantity: 1,
            unitPrice: 7999,
          },
          {
            id: 'item-0003-0003-0003-000000000003',
            productId: 'prod-0008-0008-0008-000000000008',
            quantity: 4,
            unitPrice: 6750,
          },
        ],
      },
    },
  });

  // Order 4: Confirmed, john, 2 items qty 1 each (totals correct)
  // Items: 1x Standing Desk Converter (29999) + 1x Cable Management System (12999)
  // Buggy total: 29999 + 12999 = 42998 (same as correct since qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0004-0004-0004-000000000004',
      customerId: 'cust-0002-0002-0002-000000000002', // john
      status: 'confirmed',
      total: 42998,
      items: {
        create: [
          {
            id: 'item-0004-0004-0004-000000000001',
            productId: 'prod-0010-0010-0010-000000000010',
            quantity: 1,
            unitPrice: 29999,
          },
          {
            id: 'item-0004-0004-0004-000000000002',
            productId: 'prod-0007-0007-0007-000000000007',
            quantity: 1,
            unitPrice: 12999,
          },
        ],
      },
    },
  });

  // Order 5: Confirmed, lisa, 1 item qty 5 (buggy total)
  // Items: 5x Precision Measuring Kit (9499)
  // Buggy total: 9499 (correct would be 9499*5 = 47495)
  await prisma.order.create({
    data: {
      id: 'ordr-0005-0005-0005-000000000005',
      customerId: 'cust-0005-0005-0005-000000000005', // lisa
      status: 'confirmed',
      total: 9499,
      items: {
        create: [
          {
            id: 'item-0005-0005-0005-000000000001',
            productId: 'prod-0017-0017-0017-000000000017',
            quantity: 5,
            unitPrice: 9499,
          },
        ],
      },
    },
  });

  // Order 6: Confirmed, david, 2 items
  // Items: 1x Warehouse Shelf Unit (49999) + 2x Pallet Jack (79900)
  // Buggy total: 49999 + 79900 = 129899 (correct would be 49999 + 79900*2 = 209799)
  await prisma.order.create({
    data: {
      id: 'ordr-0006-0006-0006-000000000006',
      customerId: 'cust-0006-0006-0006-000000000006', // david
      status: 'confirmed',
      total: 129899,
      items: {
        create: [
          {
            id: 'item-0006-0006-0006-000000000001',
            productId: 'prod-0003-0003-0003-000000000003',
            quantity: 1,
            unitPrice: 49999,
          },
          {
            id: 'item-0006-0006-0006-000000000002',
            productId: 'prod-0006-0006-0006-000000000006',
            quantity: 2,
            unitPrice: 79900,
          },
        ],
      },
    },
  });

  // Order 7: Shipped, sarah, 1 item qty 2 (buggy total)
  // Items: 2x Power Drill Cordless Set (17999)
  // Buggy total: 17999 (correct would be 17999*2 = 35998)
  await prisma.order.create({
    data: {
      id: 'ordr-0007-0007-0007-000000000007',
      customerId: 'cust-0003-0003-0003-000000000003', // sarah
      status: 'shipped',
      total: 17999,
      items: {
        create: [
          {
            id: 'item-0007-0007-0007-000000000001',
            productId: 'prod-0016-0016-0016-000000000016',
            quantity: 2,
            unitPrice: 17999,
          },
        ],
      },
    },
  });

  // Order 8: Shipped, john, 3 items
  // Items: 1x Hydraulic Press Mini (249900) + 1x Welding Mask (15999) + 1x Steel Toe Boot (11999)
  // Buggy total: 249900 + 15999 + 11999 = 277898 (same as correct since all qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0008-0008-0008-000000000008',
      customerId: 'cust-0002-0002-0002-000000000002', // john
      status: 'shipped',
      total: 277898,
      notes: 'Signature required on delivery',
      items: {
        create: [
          {
            id: 'item-0008-0008-0008-000000000001',
            productId: 'prod-0005-0005-0005-000000000005',
            quantity: 1,
            unitPrice: 249900,
          },
          {
            id: 'item-0008-0008-0008-000000000002',
            productId: 'prod-0018-0018-0018-000000000018',
            quantity: 1,
            unitPrice: 15999,
          },
          {
            id: 'item-0008-0008-0008-000000000003',
            productId: 'prod-0013-0013-0013-000000000013',
            quantity: 1,
            unitPrice: 11999,
          },
        ],
      },
    },
  });

  // Order 9: Delivered, lisa, 2 items qty 1 each
  // Items: 1x Shipping Scale (12499) + 1x First Aid Kit (5499)
  // Buggy total: 12499 + 5499 = 17998 (same as correct since qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0009-0009-0009-000000000009',
      customerId: 'cust-0005-0005-0005-000000000005', // lisa
      status: 'delivered',
      total: 17998,
      items: {
        create: [
          {
            id: 'item-0009-0009-0009-000000000001',
            productId: 'prod-0012-0012-0012-000000000012',
            quantity: 1,
            unitPrice: 12499,
          },
          {
            id: 'item-0009-0009-0009-000000000002',
            productId: 'prod-0015-0015-0015-000000000015',
            quantity: 1,
            unitPrice: 5499,
          },
        ],
      },
    },
  });

  // Order 10: Delivered, mike, 1 item qty 1
  // Items: 1x Bulk Fastener Kit (8999)
  // Buggy total: 8999 (same as correct since qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0010-0010-0010-000000000010',
      customerId: 'cust-0004-0004-0004-000000000004', // mike
      status: 'delivered',
      total: 8999,
      items: {
        create: [
          {
            id: 'item-0010-0010-0010-000000000001',
            productId: 'prod-0002-0002-0002-000000000002',
            quantity: 1,
            unitPrice: 8999,
          },
        ],
      },
    },
  });

  // Order 11: Cancelled, david, 1 item qty 1
  // Items: 1x Industrial Widget Pro (14999)
  // Buggy total: 14999 (same as correct since qty=1)
  await prisma.order.create({
    data: {
      id: 'ordr-0011-0011-0011-000000000011',
      customerId: 'cust-0006-0006-0006-000000000006', // david
      status: 'cancelled',
      total: 14999,
      items: {
        create: [
          {
            id: 'item-0011-0011-0011-000000000001',
            productId: 'prod-0001-0001-0001-000000000001',
            quantity: 1,
            unitPrice: 14999,
          },
        ],
      },
    },
  });

  // Order 12: Cancelled, sarah, 2 items qty varying
  // Items: 3x Steel Toe Boot (11999) + 2x Safety Helmet (3499)
  // Buggy total: 11999 + 3499 = 15498 (correct would be 11999*3 + 3499*2 = 42995)
  await prisma.order.create({
    data: {
      id: 'ordr-0012-0012-0012-000000000012',
      customerId: 'cust-0003-0003-0003-000000000003', // sarah
      status: 'cancelled',
      total: 15498,
      notes: 'Customer requested cancellation',
      items: {
        create: [
          {
            id: 'item-0012-0012-0012-000000000001',
            productId: 'prod-0013-0013-0013-000000000013',
            quantity: 3,
            unitPrice: 11999,
          },
          {
            id: 'item-0012-0012-0012-000000000002',
            productId: 'prod-0004-0004-0004-000000000004',
            quantity: 2,
            unitPrice: 3499,
          },
        ],
      },
    },
  });

  console.log('Created 12 orders with items');

  // --- Discount Codes (4) ---
  await Promise.all([
    prisma.discountCode.create({
      data: {
        id: 'disc-0001-0001-0001-000000000001',
        code: 'WELCOME10',
        description: 'Welcome discount - 10% off first order',
        discountType: 'percentage',
        discountValue: 10,
        minOrderTotal: null,
        tierRestriction: null,
        maxUses: 100,
        currentUses: 12,
        isActive: true,
        expiresAt: new Date('2030-12-31T23:59:59Z'),
      },
    }),
    prisma.discountCode.create({
      data: {
        id: 'disc-0002-0002-0002-000000000002',
        code: 'BULK50',
        description: '$50 off orders over $500',
        discountType: 'fixed',
        discountValue: 5000,
        minOrderTotal: 50000,
        tierRestriction: null,
        maxUses: null,
        isActive: true,
        expiresAt: new Date('2030-12-31T23:59:59Z'),
      },
    }),
    prisma.discountCode.create({
      data: {
        id: 'disc-0003-0003-0003-000000000003',
        code: 'LOYALTY20',
        description: '20% off for gold tier customers',
        discountType: 'percentage',
        discountValue: 20,
        minOrderTotal: null,
        tierRestriction: 'gold',
        maxUses: null,
        isActive: true,
        expiresAt: new Date('2030-12-31T23:59:59Z'),
      },
    }),
    prisma.discountCode.create({
      data: {
        id: 'disc-0004-0004-0004-000000000004',
        code: 'EXPIRED2024',
        description: 'Expired promotional discount',
        discountType: 'percentage',
        discountValue: 10,
        minOrderTotal: null,
        tierRestriction: null,
        maxUses: 50,
        currentUses: 23,
        isActive: true,
        expiresAt: new Date('2024-12-31T23:59:59Z'),
      },
    }),
  ]);

  console.log('Created 4 discount codes');
  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
