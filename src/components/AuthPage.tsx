import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const tamilNaduDistricts = [
    "Ariyalur",
    "Chengalpattu",
    "Chennai",
    "Coimbatore",
    "Cuddalore",
    "Dharmapuri",
    "Dindigul",
    "Erode",
    "Kallakurichi",
    "Kanchipuram",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Mayiladuthurai",
    "Nagapattinam",
    "Namakkal",
    "Nilgiris",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Ranipet",
    "Salem",
    "Sivagangai",
    "Tenkasi",
    "Thanjavur",
    "Theni",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupattur",
    "Tiruppur",
    "Tiruvallur",
    "Tiruvannamalai",
    "Tiruvarur",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
];

const AuthPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [isSignUp, setIsSignUp] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [signInData, setSignInData] = useState({
        email: "",
        password: "",
        rememberMe: false,
    });

    const [signUpData, setSignUpData] = useState({
        email: "",
        password: "",
        businessName: "",
        district: "",
        agreeTerms: false,
    });

    const handleSignInChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value, type, checked } = e.target;
        setSignInData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSignUpInputChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value, type, checked } = e.target;
        setSignUpData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleDistrictChange = (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
        setSignUpData((prev) => ({
            ...prev,
            district: e.target.value,
        }));
    };

    const handleSignInSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        login();
        navigate("/dashboard");
    };

    const handleSignUpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Sign Up:", signUpData);
        setIsSignUp(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md bg-white shadow-2xl rounded-3xl p-8 border border-green-100">
                <div className="text-center mb-8">
                    <div className="mx-auto h-14 w-14 rounded-2xl bg-green-600 text-white flex items-center justify-center text-2xl font-bold shadow-lg">
                        P
                    </div>
                    <h1 className="mt-4 text-3xl font-bold text-gray-800">Pasee POS</h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Manage your business smarter with Pasee POS
                    </p>
                </div>

                <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
                    <button
                        type="button"
                        onClick={() => setIsSignUp(false)}
                        className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${!isSignUp
                                ? "bg-green-600 text-white shadow"
                                : "text-gray-600 hover:text-green-600"
                            }`}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsSignUp(true)}
                        className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${isSignUp
                                ? "bg-green-600 text-white shadow"
                                : "text-gray-600 hover:text-green-600"
                            }`}
                    >
                        Sign Up
                    </button>
                </div>

                {!isSignUp ? (
                    <form onSubmit={handleSignInSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Email ID
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={signInData.email}
                                onChange={handleSignInChange}
                                placeholder="Enter your email"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={signInData.password}
                                    onChange={handleSignInChange}
                                    placeholder="Enter your password"
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-11 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-gray-600">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={signInData.rememberMe}
                                    onChange={handleSignInChange}
                                    className="h-4 w-4 accent-green-600"
                                />
                                Remember Me
                            </label>

                            <button
                                type="button"
                                className="text-green-600 hover:text-green-700 font-medium"
                            >
                                Forgot Password?
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="w-full rounded-xl bg-green-600 text-white py-3 font-semibold hover:bg-green-700 transition shadow-md"
                        >
                            Sign In
                        </button>

                        <p className="text-center text-sm text-gray-600">
                            New to Pasee POS?{" "}
                            <button
                                type="button"
                                onClick={() => setIsSignUp(true)}
                                className="text-green-600 font-semibold hover:text-green-700"
                            >
                                Sign Up
                            </button>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleSignUpSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Email ID
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={signUpData.email}
                                onChange={handleSignUpInputChange}
                                placeholder="Enter your email"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={signUpData.password}
                                    onChange={handleSignUpInputChange}
                                    placeholder="Create your password"
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-11 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Business Name
                            </label>
                            <input
                                type="text"
                                name="businessName"
                                value={signUpData.businessName}
                                onChange={handleSignUpInputChange}
                                placeholder="Enter your business name"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Choose District of Tamil Nadu
                            </label>
                            <select
                                name="district"
                                value={signUpData.district}
                                onChange={handleDistrictChange}
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                                required
                            >
                                <option value="">Select District</option>
                                {tamilNaduDistricts.map((district) => (
                                    <option key={district} value={district}>
                                        {district}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <label className="flex items-start gap-3 text-sm text-gray-600">
                            <input
                                type="checkbox"
                                name="agreeTerms"
                                checked={signUpData.agreeTerms}
                                onChange={handleSignUpInputChange}
                                className="mt-1 h-4 w-4 accent-green-600"
                                required
                            />
                            <span>
                                I agree to Pasee POS Terms of Use and have read and acknowledged
                                Privacy Policy
                            </span>
                        </label>

                        <button
                            type="submit"
                            className="w-full rounded-xl bg-green-600 text-white py-3 font-semibold hover:bg-green-700 transition shadow-md"
                        >
                            Sign Up
                        </button>

                        <p className="text-center text-sm text-gray-600">
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => setIsSignUp(false)}
                                className="text-green-600 font-semibold hover:text-green-700"
                            >
                                Sign In
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthPage;