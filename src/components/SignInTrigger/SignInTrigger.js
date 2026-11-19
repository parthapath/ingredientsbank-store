"use client";
import { useDispatch } from "react-redux";

import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";

// A button that opens the sign-in window, for things that need an account
const SignInTrigger = ({ className, children, ...rest }) => {
  const dispatch = useDispatch();

  return (
    <button
      type="button"
      className={className}
      onClick={() => dispatch(openSignInModal(true))}
      {...rest}
    >
      {children}
    </button>
  );
};

export default SignInTrigger;
