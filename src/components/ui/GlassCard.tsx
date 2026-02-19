"use client";

import React from 'react';
import styles from './GlassCard.module.css';
import { motion } from 'framer-motion';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "", hoverEffect = false }) => {
    return (
        <motion.div
            whileHover={hoverEffect ? { translateY: -5, boxShadow: "0 10px 30px rgba(0, 122, 255, 0.15)" } : {}}
            className={`${styles.card} ${className}`}
        >
            {children}
        </motion.div>
    );
};
