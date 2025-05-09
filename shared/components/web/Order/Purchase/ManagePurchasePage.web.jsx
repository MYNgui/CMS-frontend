import React, { useState } from 'react';
import ManagePurchaseMainForm from './ManagePurchaseMainForm.web';
import ManagePurchaseDetailMainForm from './ManagePurchaseDetailMainForm.web';
import '../../../../css/web/SlidePages.web.styles.css';

function ManagePurchasePage() {
    const [showDetail, setShowDetail] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [mainPageClass, setMainPageClass] = useState('');
    const [detailPageClass, setDetailPageClass] = useState('');

    const handleViewDetail = (order) => {
        setSelectedOrder(order);
        // Animate main form out and detail form in
        setMainPageClass('slide-out-left');
        setDetailPageClass('slide-in-left');
        setShowDetail(true);
    };

    const handleBackToList = () => {
        // Animate detail form out and main form in
        setMainPageClass('slide-in-right');
        setDetailPageClass('slide-out-right');
        // Delay hiding detail page until animation completes
        setTimeout(() => {
            setShowDetail(false);
            setSelectedOrder(null);
        }, 400); // Match animation duration
    };

    return (
        <div className="container-wrapper">
            {/* Main Page */}
            <div className={`page ${mainPageClass}`}>
                <ManagePurchaseMainForm onViewDetail={handleViewDetail} />
            </div>

            {/* Detail Page */}
            {selectedOrder && (
                <div className={`page ${detailPageClass}`}>
                    <ManagePurchaseDetailMainForm
                        selectedOrder={selectedOrder}
                        onBack={handleBackToList}
                    />
                </div>
            )}
        </div>
    );
}

export default ManagePurchasePage;
