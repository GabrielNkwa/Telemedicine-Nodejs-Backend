
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { googleSignUp } from "../services/apiQuery";
import { useEffect, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useForm } from "react-hook-form";

const SignupPage = () => {
  const {formState, watch, register} = useForm()
  const { errors } = formState;
  const navigate = useNavigate()
  const location = useLocation();
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false)
  const [ searchParams ] = useSearchParams()
  const password = watch("password");
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const togglePassword2Visibility = () => {
    setShowPassword2((prev) => !prev);
  };

  const handleSignInWithGoogle = async (response) => {
    try {
      const id_token = response.credential;
      const server_res = await googleSignUp(id_token);

      if (!server_res.success) {
        const { message } = server_res.error;
        console.log("Google signup error", message)

        return;
      }

      const from = location?.state?.from?.pathname || "/";
      navigate(from, { replace: true });

    } catch (err) {
      console.error("Google Sign-In Error:", err.message);
      
    } 
  };

  useEffect(() => {
    // global google
    google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: handleSignInWithGoogle
    });
    google.accounts.id.renderButton(
      document.getElementById("signInDiv"),
      {theme: 'outline', size: 'large', shape: 'circle', width: '200'}
    )
  }, [])

  // console.log("Google client Id: ", import.meta.env.VITE_GOOGLE_CLIENT_ID);
  

  return (
    <form
      className={`h-[90%] overflow-auto 
      md:px-16 px-8 py-6 flex flex-col mx-auto my-9 items-center
      gap-4 w-fit rounded-lg
    bg-[#FFFFFF] shadow-xl dark:text-white 
    dark:bg-[#141624]`}
    >
      <div className="flex flex-col gap-2 justify-center items-center mb-2">
        <h3 className="font-semibold text-2xl">
          SignUp Form
        </h3>
        <p>
          Create your account to get started!
        </p>
      </div>
      
      
      <div className="googleContainer" style={{ position: "relative" }}>
        <div
          id="signInDiv"
          style={{
            pointerEvents: isLoadingGoogle ? "none" : "auto",
            opacity: isLoadingGoogle ? 0.5 : 1,
          }}
        ></div>
      

        {isLoadingGoogle && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 10,
            }}
          >
            loading...
          </div>
        )}
      </div>
        
      <p className="text-[14px]">
        Already have an account? <Link to="/"> Go Home</Link>
      </p>
        
    </form>
  );
};

export default SignupPage;