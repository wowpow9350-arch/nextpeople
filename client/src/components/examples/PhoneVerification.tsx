import { useState } from 'react';
import PhoneVerification from '../PhoneVerification';

export default function PhoneVerificationExample() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  return (
    <PhoneVerification
      phone={phone}
      onPhoneChange={setPhone}
      verificationCode={code}
      onVerificationCodeChange={setCode}
      onSendCode={() => {
        console.log('Sending code to:', phone);
        setIsCodeSent(true);
      }}
      onVerify={() => {
        console.log('Verifying code:', code);
        setIsVerified(true);
      }}
      isCodeSent={isCodeSent}
      isVerified={isVerified}
    />
  );
}
