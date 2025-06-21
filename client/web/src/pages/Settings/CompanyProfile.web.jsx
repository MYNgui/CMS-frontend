import React, { useState } from 'react';
import ManageCompanyProfileMainForm from './ManageCompanyProfileMain.web';
import ManageCompanyProfileDetailMain from './ManageCompanyProfileDetailMain.web';
import '../../css/SlidePages.web.styles.css';
import { Box } from '@mui/material';

function CompanyProfile() {
    const [isRefreshList, setIsRefreshList] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [mainPageClass, setMainPageClass] = useState('');
    const [detailPageClass, setDetailPageClass] = useState('');

    const handleViewDetail = (company) => {
        setSelectedCompany(company);
        // Animate main form out and detail form in
        setMainPageClass('slide-out-left');
        setDetailPageClass('slide-in-left');
    };

    const handleBackToList = () => {
        // Animate detail form out and main form in
        setMainPageClass('slide-in-right');
        setDetailPageClass('slide-out-right');
        // Delay hiding detail page until animation completes
        setTimeout(() => {
            setSelectedCompany(null);
            setIsRefreshList(true);
        }, 400); // Match animation duration
    };

    return (
        <div className="container-wrapper">
            {/* Main Page */}
            <div className={`page ${mainPageClass}`}>
                <Box p={3}>
                    <ManageCompanyProfileMainForm onViewDetail={handleViewDetail} isRefreshList={isRefreshList} setIsRefreshList={setIsRefreshList} />
                </Box>
            </div>

            {/* Detail Page */}
            {selectedCompany && (
                <div className={`page ${detailPageClass}`}>
                    <Box p={3}>
                        <ManageCompanyProfileDetailMain
                            selectedCompany={selectedCompany}
                            onBack={handleBackToList}
                        />
                    </Box>
                </div>
            )}
        </div>
    );
}

export default CompanyProfile;
