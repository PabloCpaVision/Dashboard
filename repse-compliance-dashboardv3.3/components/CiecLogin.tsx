import React, { useState } from 'react';

const CiecLogin: React.FC = () => {
    const [ciec, setCiec] = useState('');
    const [password, setPassword] = useState('');
    const [isConnecting, setIsConnecting] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!ciec || !password) return;

        setIsConnecting(true);
        console.log({ ciec, password });

        // Simulate API call
        setTimeout(() => {
            setIsConnecting(false);
            // Handle success or error
        }, 1500);
    };

    return (
        <div className="flex flex-col w-full h-full p-6 bg-gray-800/40 border border-gray-700/50 rounded-xl">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-200">Conexión a Servicios SAT</h3>
                <p className="text-sm text-gray-400 mt-1">Ingresa tu CIEC para la carga automática de documentos.</p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="ciec" className="block text-sm font-medium text-gray-300 mb-1">
                           CIEC (RFC o E.firma)
                        </label>
                        <input
                            type="text"
                            id="ciec"
                            value={ciec}
                            onChange={(e) => setCiec(e.target.value)}
                            className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
                            placeholder="Tu RFC o clave CIEC"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                           Contraseña
                        </label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>
                <div className="mt-auto pt-4">
                    <button
                        type="submit"
                        disabled={isConnecting || !ciec || !password}
                        className="w-full px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isConnecting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Conectando...
                            </>
                        ) : "Conectar Servicios"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CiecLogin;
