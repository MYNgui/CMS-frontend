export const rfqList = [
  {
    id: 1,
    rfqCode: 'RFQ-2025-001',
    requestDate: '2025-01-05',
    requestBy: 'PROC-001',
    status: 'DRAFT',
    remarks: 'Initial RFQ for office supplies',
    items: [
      {
        rfqDetailCode: 'RFQD-001-01',
        itemCode: 'ITEM-PAPER-A4',
        requestedQty: 100,
        suppliers: [
          { contactCode: 'SUP-ALPHA', status: 'INVITED' },
          { contactCode: 'SUP-BETA', status: 'INVITED' },
        ],
      },
    ],
  },

  {
    id: 2,
    rfqCode: 'RFQ-2025-002',
    requestDate: '2025-01-08',
    requestBy: 'PROC-002',
    status: 'SENT',
    remarks: 'IT hardware procurement',
    items: [
      {
        rfqDetailCode: 'RFQD-002-01',
        itemCode: 'ITEM-LAPTOP-14',
        requestedQty: 15,
        suppliers: [
          { contactCode: 'SUP-TECH1', status: 'INVITED' },
          { contactCode: 'SUP-TECH2', status: 'INVITED' },
        ],
      },
      {
        rfqDetailCode: 'RFQD-002-02',
        itemCode: 'ITEM-MONITOR-27',
        requestedQty: 20,
        suppliers: [
          { contactCode: 'SUP-TECH1', status: 'INVITED' },
          { contactCode: 'SUP-TECH3', status: 'INVITED' },
        ],
      },
    ],
  },

  {
    id: 3,
    rfqCode: 'RFQ-2025-003',
    requestDate: '2025-01-12',
    requestBy: 'PROC-001',
    status: 'PARTIALLY_QUOTED',
    remarks: 'Factory maintenance items',
    items: [
      {
        rfqDetailCode: 'RFQD-003-01',
        itemCode: 'ITEM-BEARING-6205',
        requestedQty: 50,
        suppliers: [
          { contactCode: 'SUP-IND-A', status: 'QUOTED' },
          { contactCode: 'SUP-IND-B', status: 'NO_RESPONSE' },
        ],
      },
      {
        rfqDetailCode: 'RFQD-003-02',
        itemCode: 'ITEM-VBELT-A42',
        requestedQty: 30,
        suppliers: [
          { contactCode: 'SUP-IND-A', status: 'INVITED' },
          { contactCode: 'SUP-IND-C', status: 'INVITED' },
        ],
      },
    ],
  },

  {
    id: 4,
    rfqCode: 'RFQ-2025-004',
    requestDate: '2025-01-15',
    requestBy: 'PROC-003',
    status: 'FULLY_QUOTED',
    remarks: 'Cleaning services yearly contract',
    items: [
      {
        rfqDetailCode: 'RFQD-004-01',
        itemCode: 'SERVICE-CLEANING',
        requestedQty: 1,
        suppliers: [
          { contactCode: 'SUP-SERVICE1', status: 'QUOTED' },
          { contactCode: 'SUP-SERVICE2', status: 'QUOTED' },
          { contactCode: 'SUP-SERVICE3', status: 'REJECTED' },
        ],
      },
    ],
  },

  {
    id: 5,
    rfqCode: 'RFQ-2025-005',
    requestDate: '2025-01-18',
    requestBy: 'PROC-002',
    status: 'CLOSED',
    remarks: 'Raw material sourcing – completed',
    items: [
      {
        rfqDetailCode: 'RFQD-005-01',
        itemCode: 'RAW-CHEM-A',
        requestedQty: 500,
        suppliers: [
          { contactCode: 'SUP-CHEM1', status: 'ACCEPTED' },
          { contactCode: 'SUP-CHEM2', status: 'REJECTED' },
        ],
      },
      {
        rfqDetailCode: 'RFQD-005-02',
        itemCode: 'RAW-CHEM-B',
        requestedQty: 300,
        suppliers: [
          { contactCode: 'SUP-CHEM1', status: 'ACCEPTED' },
          { contactCode: 'SUP-CHEM3', status: 'NO_RESPONSE' },
        ],
      },
    ],
  },
];
