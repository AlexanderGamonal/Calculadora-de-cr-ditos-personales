
import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-white mt-12 py-6 border-t">
            <div className="container mx-auto text-center text-sm text-slate-500">
                <p>&copy; {new Date().getFullYear()} Calculadora de Créditos Personales. Todos los derechos reservados.</p>
                <p className="mt-1">Una herramienta para una mejor planificación financiera.</p>
            </div>
        </footer>
    );
}
