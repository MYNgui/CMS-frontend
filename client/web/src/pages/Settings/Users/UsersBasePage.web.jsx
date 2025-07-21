import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';
import { Box } from '@mui/material';
import UsersMainPage from './UsersMainPage.web';
import UsersFormPage from './UsersFormPage.web';
import UsersDetailsPage from './UsersDetailsPage.web';

function UsersBasePage() {

    const [previousPage, setPreviousPage] = useState('main');
    const [selectedItemFromMain, setSelectedItemFromMain] = useState(null);

    const { showNotifyBar } = useNotifyBar();

    const handlePageChange = async (pagename, data, previous) => {
        setCurrentPage(pagename);

        if(data) {
            setSelectedItemFromMain(data);
        }
        else {
            setSelectedItemFromMain(null);
        }

        if(previous) {
            setPreviousPage(previous);
        }
    };

    const pages = {
        main: 
            <UsersMainPage
                goTo={handlePageChange}
            />,
        detail: 
            <UsersDetailsPage
                goTo={handlePageChange}
                selectedItemFromMain={selectedItemFromMain}
                setSelectedItemFromMain={setSelectedItemFromMain}
            />,
        form: 
            <UsersFormPage
                user={selectedItemFromMain}
                previousPage={previousPage}
                onSuccess={async (action, values) => {
                    await handlePageChange('detail', values);

                    if (action === 'C') {
                        showNotifyBar({ message: "User added successfully.", type: 'success', duration: 5 });
                    } else if (action === 'U') {
                        showNotifyBar({ message: "User updated successfully.", type: 'success', duration: 5 });
                    }
                }}
                onClose={handlePageChange}
            />,
    }

    const [currentPage, setCurrentPage] = useState('main');

    useEffect(() => {
    }, []);
    
    return (
        <Box height="100%">
            {pages[currentPage]}
        </Box>
    );
}

export default UsersBasePage;
