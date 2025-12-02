import { useWindowDimensions } from 'react-native';

const BREAKPOINT = 600;

interface ResponsiveLayout {
    width: number;
    height: number;
    isLandscape: boolean;
    isTabletLayout: boolean; 
}

/**
 * Hook personalizado para detectar el ancho de la ventana y determinar si se debe usar 
 * un diseño horizontal/tablet.
 *
 * Devuelve un objeto con las dimensiones y banderas booleanas para aplicar estilos condicionales.
 */
export default function useResponsiveLayout(): ResponsiveLayout {
    const { width, height } = useWindowDimensions();

    const isLandscape = width > height;
    const isTabletLayout = width > BREAKPOINT;

    return {
        width,
        height,
        isLandscape,
        isTabletLayout,
    };
}