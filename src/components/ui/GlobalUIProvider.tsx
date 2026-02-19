"use client";

import React from 'react';
import { ToastContainer } from './Toast';
import { ConfirmDialog } from './ConfirmDialog';
import { ConnectivityListener } from './ConnectivityListener';

export const GlobalUIProvider = () => {
    return (
        <>
            <ToastContainer />
            <ConfirmDialog />
            <ConnectivityListener />
        </>
    );
};
