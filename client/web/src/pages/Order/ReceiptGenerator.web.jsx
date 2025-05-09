import {
    Document, Page, Text, View, StyleSheet, Image
} from '@react-pdf/renderer';
// import logoPng from '../../../assets/Logo.png';
  
const puchaseStyles = StyleSheet.create({
    page: { padding: 50, fontSize: 10 },
    divider:{ height: 1, backgroundColor: '#CCCCCC', marginVertical: 15 },
    receiptHeader: { flexDirection: 'row', justifyContent: 'center' },
    mainDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
    supplierDetails: { flexDirection: 'column' },
    paymentDetails: { flexDirection: 'column' },
    label:{ fontWeight: 700 },
    tableHeader:{ flexDirection:'row', marginVertical: 5, marginTop: 20, fontWeight: 'bold' },
    cellRow: { flexDirection: 'row', marginVertical: 8, justifyContent: 'space-between' },
    cell: { width: '20%', textAlign:'right' },
    cellDivider:  {height: 1, backgroundColor: '#CCCCCC', marginVertical: 1 },
    summaryDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
    orderByDetails: { flexDirection: 'column', border: '1 solid #000', width: '30%' },
    summaryDetails: { flexDirection: 'column' },
});
  
const saleStyles = StyleSheet.create({
    page: { padding: 30, fontSize: 10 },
    receiptHeaderRow: { flexDirection: 'row', justifyContent: 'space-between' },
    supplierImage: { flexDirection: 'column', width: '25%' },
    supplierDetails: { flexDirection: 'column', width: '75%', alignItems: 'left' },
    divider:{ height: 2, backgroundColor: '#000000', marginVertical: 5 },
    mainDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
    customerDetails: { flexDirection: 'column' },
    paymentDetails: { flexDirection: 'column' },
    table: { borderWidth: 1, borderColor: '#000', width: '100%' },
    tableHeader:{ flexDirection:'row', borderBottomWidth: 1, fontWeight: 'bold' },
    cellRow: { flexDirection: 'row', borderBottomWidth: 1  },
    cell: { width: '20%', borderRightWidth: 1, borderColor: '#000', padding: 4, fontSize: 10, textAlign:'right' },
    summaryDetailsRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
    summaryDetails: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
});

const ReceiptGenerator = ({ order }) => {
    // Purchase Receipt
    return order.orderType === 'PUR' ? (
    <Document>
      {order.orderDetail.map((od, i)=>(
        <Page size="A4" key={i} orientation='landscape' style={puchaseStyles.page}>
            <View style={puchaseStyles.receiptHeader}>
            {/* <Image src={logoPng} style={{ width: 80 }} /> */}
            <Text>Receipt #{order.orderCode + '/' + od.orderDetailCode}</Text>
            </View>
    
            <View style={puchaseStyles.divider} />

            {/* supplier block */}
            <View style={puchaseStyles.mainDetailsRow}>
                <View style={puchaseStyles.supplierDetails}>
                    <Text style={{fontWeight: 'bold', fontSize: 16}}>
                        Supplier:
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        {od.contactCode}
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        {od.contactDetails.displayName}
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        {od.contactDetails.email}
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        {od.contactDetails.contactPersonNo}
                    </Text>
                </View>
                
                <View style={puchaseStyles.paymentDetails}>
                    <Text style={{fontWeight: 'bold', fontSize: 16}}>
                        Payment Details:
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        Date of Invoice: {new Date(order.orderDate).toLocaleDateString(undefined, {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                    </Text>
                    <Text style={{ fontSize: 10}}>
                        To Be Continue.. (status and etc.)
                    </Text>
                </View>
            </View>
            
    
            {/* item table */}
            <View style={puchaseStyles.tableHeader}>
                <Text style={{ width: '5%' }}>#</Text>
                <Text style={{ width: '35%' }}>Item</Text>
                <Text style={puchaseStyles.cell}>Qty</Text>
                <Text style={puchaseStyles.cell}>Price</Text>
                <Text style={puchaseStyles.cell}>Discount (%)</Text>
                <Text style={puchaseStyles.cell}>Total</Text>
            </View>
            
            {od.orderSubDetail.map((osd,j)=>(
                <View>
                    <View style={puchaseStyles.cellDivider} />
                    
                    <View key={j} style={puchaseStyles.cellRow}>
                        <Text style={{ width:'5%' }}>{(j + 1)}</Text>
                        <Text style={{ width:'35%' }}>{osd.productCode}</Text>
                        <Text style={puchaseStyles.cell}>{osd.quantity}</Text>
                        <Text style={puchaseStyles.cell}>{osd.price}</Text>
                        <Text style={puchaseStyles.cell}>{osd.discount}</Text>
                        <Text style={puchaseStyles.cell}>{osd.totalPrice}</Text>
                    </View>
                </View>
            ))}
    
            {/* summary block at fixed bottom */}
            {/* <View style={{ position:'absolute', bottom:20, right:20 }}></View> */}
            <View style={puchaseStyles.summaryDetailsRow}>
                <View style={puchaseStyles.orderByDetails}>
                    <Text style={{margin: 10}}/>
                    <Text style={{fontWeight: 'bold', marginHorizontal: 10, marginVertical: 1}}>{order.orderByContactDetails.displayName}</Text>
                    <Text style={{fontWeight: 'bold', marginHorizontal: 10, marginVertical: 1}}>{order.orderByContactDetails.address1 + ', ' + order.orderByContactDetails.address2 + ', '+ order.orderByContactDetails.address3}</Text>
                    <Text style={{fontWeight: 'bold', marginHorizontal: 10, marginVertical: 1}}>{order.orderByContactDetails.contactPersonNo}</Text>
                    <Text style={{margin: 10}}/>
                    <Text style={{fontWeight: 'bold', marginHorizontal: 10, marginVertical: 1}}>{order.orderByContactDetails.displayName}</Text>
                    <Text style={{fontWeight: 'bold', marginHorizontal: 10, marginVertical: 1}}>{order.orderByContactDetails.email}</Text>
                    <Text style={{margin: 10}}/>
                </View>
                <View style={puchaseStyles.summaryDetails}>
                    <Text style={puchaseStyles.label}>Grand Total: RM {od.totalNetPrice}</Text>
                    <Text>Paid: RM {od.netPayment}</Text>
                    <Text>Due: RM {od.dueAmt}</Text>
                </View>
            </View>

            <View style={{ position:'absolute', bottom:50, left: 50, right: 50, }}>
                <View style={puchaseStyles.divider} />

                <View style={{flexDirection: 'row', justifyContent: 'center',}}>
                    <Text style={{fontWeight: 'bold', marginVertical: 1}}>Copyright © 2025 CMS. All rights reserved.</Text>
                </View>
            </View>
            

        </Page>
      ))}
    </Document>
    )
    : 
    // Sale Receipt
    (
    <Document>
    {order.orderDetail.map((od, i)=>(
      <Page size="A4" key={i} orientation='portrait' style={saleStyles.page}>
          {/* Left image, right Company details */}
          <View style={saleStyles.receiptHeaderRow}>
            <View style={saleStyles.supplierImage}>
                {/* <Image src={logoPng} style={{ width: 80 }} /> */}
            </View>
            <View style={saleStyles.supplierDetails}>
                <Text style={{ fontSize: 12, fontWeight: 'bold' }}>{order.orderByContactDetails.displayName + ' (' + order.orderByContactDetails.registrationNo + ')'}</Text>
                <View style={saleStyles.divider} />
                <Text>{order.orderByContactDetails.address1}</Text>
                <Text>{order.orderByContactDetails.address2}</Text>
                <Text>{order.orderByContactDetails.address3}</Text>
                <Text>{order.orderByContactDetails.contactPersonNo}</Text>
            </View>
          </View>

          {/* Customer block */}
          <View style={saleStyles.mainDetailsRow}>
              <View style={saleStyles.customerDetails}>
                  <Text style={{fontWeight: 'bold', fontSize: 16}}>
                      Sold To:
                  </Text>
                  <View style={{ flexDirection: 'row' }}>
                    <View style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                        <Text style={{ fontSize: 10}}>Customer Name</Text>
                        <Text style={{ fontSize: 10}}>Address</Text>
                        <Text style={{ fontSize: 10}}>{'\u00A0'}</Text>
                        <Text style={{ fontSize: 10}}>{'\u00A0'}</Text>
                        <Text style={{ fontSize: 10}}>Contact No.</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', marginHorizontal: 5 }}>
                        <Text style={{ fontSize: 10}}>:</Text>
                        <Text style={{ fontSize: 10}}>:</Text>
                        <Text style={{ fontSize: 10}}>{'\u00A0'}</Text>
                        <Text style={{ fontSize: 10}}>{'\u00A0'}</Text>
                        <Text style={{ fontSize: 10}}>:</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.displayName}</Text>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.address1}</Text>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.address2}</Text>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.address3}</Text>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.contactPersonNo}</Text>
                    </View>
                  </View>
              </View>
              
              <View style={saleStyles.paymentDetails}>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{fontWeight: 'bold', fontSize: 16}}>
                      Official Receipt
                  </Text>
                  </View>
                  
                  <View style={{ flexDirection: 'row' }}>
                    <View style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                        <Text style={{ fontSize: 10}}>SST Reg. No.</Text>
                        <Text style={{ fontSize: 10}}>Receipt No.</Text>
                        <Text style={{ fontSize: 10}}>Date</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'center', marginHorizontal: 5 }}>
                        <Text style={{ fontSize: 10}}>:</Text>
                        <Text style={{ fontSize: 10}}>:</Text>
                        <Text style={{ fontSize: 10}}>:</Text>
                    </View>
                    <View style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                        <Text style={{ fontSize: 10}}>{od.contactDetails.SSTRegistrationNo}</Text>
                        <Text style={{ fontSize: 10}}>{order.orderCode + '/' + od.orderDetailCode}</Text>
                        <Text style={{ fontSize: 10}}>{new Date(order.orderDate).toLocaleDateString(undefined, {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}</Text>
                    </View>
                  </View>
              </View>
          </View>
          
  
          {/* item table */}
          <View style={[saleStyles.table, {borderBottomWidth: 0}]}>
            <View style={saleStyles.tableHeader}>
                <Text style={[saleStyles.cell, { width: '10%', textAlign: 'center' }]}>#</Text>
                <Text style={[saleStyles.cell, { width: '40%', textAlign: 'left' }]}>Item</Text>
                <Text style={[saleStyles.cell, { width: '10%' }]}>Qty</Text>
                <Text style={[saleStyles.cell, { width: '10%' }]}>Price</Text>
                <Text style={[saleStyles.cell, { width: '15%' }]}>Discount (%)</Text>
                <Text style={[saleStyles.cell, { width: '15%', borderRightWidth: 0 }]}>Total</Text>
            </View>
            
            {od.orderSubDetail.map((osd,j)=>(
                <View>                    
                    <View key={j} style={saleStyles.cellRow}>
                        <Text style={[saleStyles.cell, { width: '10%', textAlign: 'center' }]}>{(j + 1)}</Text>
                        <Text style={[saleStyles.cell, { width: '40%', textAlign: 'left' }]}>{osd.productCode}</Text>
                        <Text style={[saleStyles.cell, { width: '10%' }]}>{osd.quantity}</Text>
                        <Text style={[saleStyles.cell, { width: '10%' }]}>{osd.price}</Text>
                        <Text style={[saleStyles.cell, { width: '15%' }]}>{osd.discount}</Text>
                        <Text style={[saleStyles.cell, { width: '15%', borderRightWidth: 0 }]}>{osd.totalPrice}</Text>
                    </View>
                </View>
            ))}
          </View>
          
  
          {/* summary block at fixed bottom */}
          {/* <View style={{ position:'absolute', bottom:20, right:20 }}></View> */}
          <View style={saleStyles.summaryDetailsRow}>
            <View style={{ width: '50%' }}>
              <View style={saleStyles.summaryDetails}>
                  <Text>Sub Total (RM)</Text>
                  <Text>{od.totalNetPrice}</Text>
              </View>
              <View style={saleStyles.summaryDetails}>
                  <Text>Tax</Text>
                  <Text>(To be Continue..)</Text>
              </View>
              <View style={[saleStyles.summaryDetails, { borderTopWidth: 1, marginTop: 4 }]}>
                  <Text>Total (RM)</Text>
                  <Text>{od.totalNetPrice}</Text>
              </View>
            </View>
          </View>

          <View style={{ position:'absolute', bottom:50, left: 50, right: 50, }}>
              <Text>Note : This is a computer generated printout, no signature is required.</Text>

              <View style={saleStyles.divider} />

              <View style={{flexDirection: 'row', justifyContent: 'center',}}>
                  <Text style={{fontWeight: 'bold', marginVertical: 1}}>Copyright © 2025 CMS. All rights reserved.</Text>
              </View>
          </View>
          

      </Page>
    ))}
  </Document>)};
export default ReceiptGenerator;