import {
    Document, Page, Text, View, StyleSheet, Image
} from '@react-pdf/renderer';
import StatusChip from '../Common/StatusChip.web';
// import logoPng from '../../../assets/Logo.png';
  
const purchaseStyles = StyleSheet.create({
    page: { padding: 30, fontSize: 10 },
    label:{ fontWeight: 700, fontSize: '1.2rem', },
    divider:{ height: 1, backgroundColor: '#CCCCCC', marginVertical: 15 },
    topHeader: { flexDirection: 'column', border: '1px solid #CCCCCC', borderRadius: '3px', width: '100%', padding: 15 },
    companyDetailsRow: { flexDirection: 'column' },
    titleRow: { fontSize: '3rem', fontWeight: 'bold', textAlign: 'right', },
    mainDetailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    supplierDetailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    orderSummaryRow: { flexDirection: 'column',  },
    tableContainer: { flexDirection: 'column', border: '1px solid #CCCCCC', borderRadius: '3px', marginVertical: 15 },
    tableHeader:{ flexDirection:'row', fontWeight: 'bold', backgroundColor: '#f9f9f9' },
    cellRow: { flexDirection: 'row', margin: 10, alignItems: 'center' },
    cellDivider:  {height: 1, backgroundColor: '#CCCCCC' },
    remarksRow: { flexDirection: 'column', },
    paymentDetailsRow: { flexDirection: 'column', justifyContent: 'right' },
    card: {
        border: '1 solid #ccc',
        borderRadius: 6,
        padding: 10,
        marginVertical: 10,
        // backgroundColor: '#f9f9f9',
    }  
});

const PurchaseOrdersPdfGenerator = ({ order }) => {
    let firstChunkSize = 10;
    let chunkSize = 15;
    
    let orderDetailsChunks = [];
    for (let i = 0; i < order.orderDetails.length; i += (i === 0 ? firstChunkSize : chunkSize)) {
        if(i === 0) { 
            orderDetailsChunks.push(order.orderDetails.slice(i, i + firstChunkSize));
        }
        else {
            orderDetailsChunks.push(order.orderDetails.slice(i, i + chunkSize));
        }
        
    }

    // To make remarks and summary rows goes to next page
    if((orderDetailsChunks.length === 1 && orderDetailsChunks[0].length === firstChunkSize) ||
       (orderDetailsChunks[(orderDetailsChunks.length - 1)].length === chunkSize)) 
    {
        orderDetailsChunks.push(null);
    }

    //console.log(orderDetailsChunks);

    // Purchase Receipt
    return (
    <Document>
        {orderDetailsChunks.map((odChunk, idx) => (
            <Page size="A4" orientation='portrait' style={purchaseStyles.page}>
                {idx === 0 ? 
                (
                    <>
                        <View style={purchaseStyles.topHeader}>
                            <View style={[{ flexDirection: 'row', justifyContent: 'space-between' }]}>
                                {/* <Image src={logoPng} style={{ width: 80 }} /> */}
                                <View style={purchaseStyles.companyDetailsRow}>
                                    <Text style={[{ fontWeight: 'bold', fontSize: '2.5rem', marginBottom: 5 }]}>TEST</Text>
                                    <Text style={[{ marginVertical: 1 }]}>abc</Text>
                                    <Text style={[{ marginVertical: 1 }]}>def</Text>
                                    <Text style={[{ marginVertical: 1 }]}>ghi</Text>
                                </View>

                                <Text style={purchaseStyles.titleRow}>PURCHASE{ '\n' } ORDER</Text>

                            </View>

                            <View style={[{ flexDirection: 'row', justifyContent: 'space-between' }]}>
                                <View style={[purchaseStyles.divider, { flex: '1', }]} />

                                {/* <Text style={[purchaseStyles.label, { marginLeft: 10, marginVertical: 8 }]}>Status: </Text>
                                <Text style={[purchaseStyles.label, { fontWeight: 'normal', marginVertical: 8 }]}>{order.statusDetails.statusLabel}</Text> */}
                            </View>

                            <View style={purchaseStyles.mainDetailsRow}>
                                <View style={{ flexDirection: 'column', marginVertical: 5 }}>
                                    <Text style={purchaseStyles.label}>Purchase Order #</Text>
                                    <Text>{order.orderCode}</Text>
                                </View>

                                <View style={{ flexDirection: 'column', marginVertical: '5' }}>
                                    <Text style={purchaseStyles.label}>Order Date</Text>
                                    <Text>{new Date(order.orderDate).toLocaleDateString('en-CA')}</Text>
                                </View>

                                <View style={{ flexDirection: 'column', marginVertical: '5' }}>
                                    <Text style={purchaseStyles.label}>Expected Delivery Date</Text>
                                    <Text>{new Date(order.deliveryDate).toLocaleDateString('en-CA')}</Text>
                                </View>
                            </View>
                        </View>

                        <View style={{ marginVertical: 2 }} />

                        <View style={[purchaseStyles.supplierDetailsRow, { width: '100%' }]}>
                            <View style={[purchaseStyles.card, { width: '35%' }]}>
                                <Text style={purchaseStyles.label}>Supplier</Text>
                                <Text>{order.supplierContactDetails.displayName}</Text>
                                <Text>{order.supplierContactDetails.address1}</Text>
                                <Text>{order.supplierContactDetails.address2}</Text>
                                <Text>{order.supplierContactDetails.address3}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '60%' }}>
                                <View style={[purchaseStyles.card, { width: '45%' }]}>
                                    <Text style={purchaseStyles.label}>Billing Address</Text>
                                    
                                </View>
                                <View style={[purchaseStyles.card, { width: '45%' }]}>
                                    <Text style={purchaseStyles.label}>Shipping Address</Text>
                                    
                                </View>
                            </View>
                        </View>

                        <View style={[purchaseStyles.divider, { marginVertical: 10 }]} />
                    </>
                ) 
                : 
                (
                    <></>
                )}

                <View style={purchaseStyles.orderSummaryRow}>
                    {idx === 0 && (<Text style={[purchaseStyles.label, { fontSize: '1.5rem' }]}>ORDER SUMMARY</Text>)}
                    
                    {odChunk && (
                        <View style={purchaseStyles.tableContainer}>
                            <View style={purchaseStyles.tableHeader}>
                                <View style={purchaseStyles.cellRow}>
                                    <Text style={[{ width: '35%' }]}>Items & Description</Text>
                                    <Text style={[{ width: '15%', textAlign: 'right' }]}>Qty</Text>
                                    <Text style={[{ width: '25%', textAlign: 'right' }]}>Unit Price</Text>
                                    <Text style={[{ width: '25%', textAlign: 'right' }]}>Total (RM)</Text>
                                </View>
                            </View>

                            {odChunk.map(od => {
                                return(
                                    <>
                                        <View style={purchaseStyles.cellDivider} />
                                        <View style={purchaseStyles.cellRow}>
                                            <Text style={[{ width: '35%' }]}>
                                                <Text style={[{ fontWeight: 'bold' }]}>
                                                    { od.itemName + '\n' }
                                                </Text>
                                                <Text style={[{ fontSize: '0.8rem', fontStyle: 'italic', color: '#575757' }]}>
                                                    { od.description }
                                                </Text>
                                            </Text>
                                            <Text style={[{ width: '15%', textAlign: 'right' }]}>{od.quantity}</Text>
                                            <Text style={[{ width: '25%', textAlign: 'right' }]}>{od.unitPrice}</Text>
                                            <Text style={[{ width: '25%', textAlign: 'right' }]}>{(parseFloat(od.quantity) * parseFloat(od.unitPrice)).toFixed(2)}</Text>
                                        </View>
                                    </>
                                );
                            })}
                        </View>
                    )}

                    {(idx + 1) >= orderDetailsChunks.length ? 
                    (
                        <View style={[{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', margin: 5 }]}>
                            <View style={[purchaseStyles.remarksRow, { width: '40%', margin: 5 }]}>
                                <Text style={purchaseStyles.label}>Remarks</Text>
                                <Text>{order.remarks}</Text>
                            </View>
                            <View style={[purchaseStyles.paymentDetailsRow, { width: '40%' }]}>
                                <View style={[{ flexDirection: 'row', justifyContent: 'space-between', margin: 5 }]}>
                                    <Text style={[{ width: '50%' }]}>Sub Total</Text>
                                    <Text>RM </Text>
                                    <Text style={[{ width: '30%', textAlign: 'right' }]}>
                                        {order.orderDetails.reduce((sum, od) => sum + od.unitPrice * od.quantity, 0).toFixed(2)}
                                    </Text>
                                </View>
                                
                                <View style={[{ flexDirection: 'row', justifyContent: 'space-between', margin: 5 }]}>
                                    <Text style={[{ width: '50%' }]}>Discount</Text>
                                    <Text>RM </Text>
                                    <Text style={[{ width: '30%', textAlign: 'right' }]}>
                                        {order.orderDetails.reduce((sum, od) => sum + (od.unitPrice * od.quantity * (od.discount / 100)), 0).toFixed(2)}
                                    </Text>
                                </View>

                                <View style={purchaseStyles.cellDivider} />
                            
                                <View style={[{ flexDirection: 'row', justifyContent: 'space-between', margin: 5 }]}>
                                    <Text style={[purchaseStyles.label, { width: '50%' }]}>Total</Text>
                                    <Text style={purchaseStyles.label}>RM </Text>
                                    <Text style={[purchaseStyles.label, { width: '30%', textAlign: 'right' }]}>
                                        {parseFloat(order.totalAmount).toFixed(2)}
                                    </Text>
                                </View>

                            </View>
                        </View>
                    ) 
                    : 
                    (
                        <></>
                    )}

                </View>
                
                <View style={[{ position:'absolute', bottom:20, left: 30, right: 30, }]}>
                    <View style={[purchaseStyles.divider, { marginVertical: 5 }]} />

                    <View style={[{ flexDirection: 'row', justifyContent: 'center', }]}>
                        <Text style={[{ fontWeight: 'bold', marginVertical: 1 }]}>Copyright © 2025 POKO. All rights reserved.</Text>
                    </View>
                </View>

            </Page> 
        ))}
    </Document>
    )
};

export default PurchaseOrdersPdfGenerator;