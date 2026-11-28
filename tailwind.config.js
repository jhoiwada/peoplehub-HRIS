import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                ivory: {
                    50: '#FAF9F6',
                    100: '#F4F1EA',
                    200: '#E7E2D8',
                },
                forest: {
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    600: '#059669',
                    700: '#047857',
                    800: '#065F46',
                    900: '#064E3B',
                    950: '#022C22',
                },
                copper: {
                    50: '#FFFBEB',
                    100: '#FEF3C7',
                    700: '#B45309',
                    800: '#92400E',
                },
            },
        },
    },

    plugins: [forms],
};
