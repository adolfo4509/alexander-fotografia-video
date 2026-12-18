import React from 'react';

export default function AnimatedLogo() {
    return (
        <div style={styles.container}>
            <a href="#inicio" style={styles.logoLink}>
                <svg
                    width="270"
                    height="66"
                    viewBox="0 0 420 110"
                    fill="none"
                    xmlns="http://w3.org"
                    role="img"
                    aria-label="Alexander Fotografía - Video"
                >
                    <defs>
                        {/* Gradiente dorado base */}
                        <linearGradient id="goldBase" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8c7355" />
                            <stop offset="50%" stopColor="#d4b886" />
                            <stop offset="100%" stopColor="#8c7355" />
                        </linearGradient>

                        {/* Destello continuo */}
                        <linearGradient id="goldShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#fff4d4" stopOpacity="0" />
                            <stop offset="45%" stopColor="#fff4d4" stopOpacity="0.9" />
                            <stop offset="55%" stopColor="#ffffff" stopOpacity="1" />
                            <stop offset="100%" stopColor="#fff4d4" stopOpacity="0" />
                            <animateTransform
                                attributeName="gradientTransform"
                                type="translate"
                                from="-1 0"
                                to="2 0"
                                dur="4s"
                                repeatCount="indefinite"
                            />
                        </linearGradient>

                        {/* Máscara del logo completo */}
                        <mask id="logoMask">
                            <circle cx="55" cy="55" r="44" stroke="white" strokeWidth="3" />
                            <text
                                x="55"
                                y="58"
                                dominantBaseline="middle"
                                textAnchor="middle"
                                fill="white"
                                style={svgStyles.af}
                            >
                                AF
                            </text>
                            <text x="122" y="54" fill="white" style={svgStyles.title}>
                                ALEXANDER
                            </text>
                            <text x="124" y="76" fill="white" style={svgStyles.subtitle}>
                                FOTOGRAFÍA - VIDEO
                            </text>
                        </mask>
                    </defs>

                    {/* Capa base */}
                    <g>
                        <circle
                            cx="55"
                            cy="55"
                            r="44"
                            stroke="url(#goldBase)"
                            strokeWidth="2.5"
                        />
                        <text
                            x="55"
                            y="58"
                            dominantBaseline="middle"
                            textAnchor="middle"
                            fill="url(#goldBase)"
                            style={svgStyles.af}
                        >
                            AF
                        </text>
                        <text x="122" y="54" fill="url(#goldBase)" style={svgStyles.title}>
                            ALEXANDER
                        </text>
                        <text x="124" y="76" fill="#a8906c" style={svgStyles.subtitle}>
                            FOTOGRAFÍA - VIDEO
                        </text>
                    </g>

                    {/* Capa de brillo animado */}
                    <rect
                        x="0"
                        y="0"
                        width="420"
                        height="110"
                        fill="url(#goldShimmer)"
                        mask="url(#logoMask)"
                    />
                </svg>
            </a>
        </div>
    );
}

const styles = {
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1b1714',
        padding: '12px 48px',
        width: '100%',
        boxSizing: 'border-box',
    },
    logoLink: {

        textDecoration: 'none',
        userSelect: 'none',
    },
    nav: {
        display: 'flex',
        alignItems: 'center',
        gap: '32px',
    },
    navLink: {
        color: '#e5e0d8',
        textDecoration: 'none',
        fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: '400',
        letterSpacing: '0.03em',
    },
    logoutBtn: {
        background: 'none',
        border: 'none',
        color: '#e5e0d8',
        fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
        fontSize: '14px',
        cursor: 'pointer',
        padding: 0,
    },
    ctaBtn: {
        color: '#e5e0d8',
        textDecoration: 'none',
        fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: '600',
        letterSpacing: '0.14em',
        border: '1px solid #9c8663',
        padding: '14px 24px',
        backgroundColor: 'transparent',
    },
};

const svgStyles = {
    af: {
        fontFamily: "'Playfair Display', 'Times New Roman', Georgia, serif",
        fontSize: '40px',
        letterSpacing: '-2px',
    },
    title: {
        fontFamily: "'Playfair Display', 'Times New Roman', Georgia, serif",
        fontSize: '31px',
        letterSpacing: '0.14em',
    },
    subtitle: {
        fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
        fontSize: '12px',
        letterSpacing: '0.26em',
    },
};