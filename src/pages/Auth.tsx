import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Valid email daalo bhai'),
  password: z.string().min(6, 'Password kam se kam 6 characters ka hona chahiye')
});

const signupSchema = z.object({
  fullName: z.string().min(2, 'Naam toh batao apna').max(100, 'Naam bahut lamba hai'),
  username: z.string().min(3, 'Username kam se kam 3 characters ka hona chahiye').max(30, 'Username 30 characters se zyada nahi').regex(/^[a-zA-Z0-9_]+$/, 'Username mein sirf letters, numbers aur underscore allowed hai'),
  email: z.string().email('Valid email daalo bhai'),
  password: z.string().min(6, 'Password kam se kam 6 characters ka hona chahiye'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords match nahi kar rahe',
  path: ['confirmPassword']
});

const Auth = () => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'login';
  const [isLogin, setIsLogin] = useState(mode !== 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  
  const { user, signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const validation = loginSchema.safeParse({ email, password });
      if (!validation.success) {
        toast({
          title: 'Error',
          description: validation.error.errors[0].message,
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }

      const { error } = await signIn(email, password);
      
      if (error) {
        let errorMessage = 'Login failed';
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Galat email ya password, dobara try karo';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Pehle email verify karo bhai';
        }
        toast({
          title: 'Login Failed',
          description: errorMessage,
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Welcome Back! 👋',
          description: 'Successfully logged in'
        });
        navigate('/');
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Kuch gadbad ho gayi, baad mein try karo',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const validation = signupSchema.safeParse({ 
        email, 
        password, 
        confirmPassword, 
        fullName, 
        username 
      });
      
      if (!validation.success) {
        toast({
          title: 'Error',
          description: validation.error.errors[0].message,
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }

      if (!agreedToTerms) {
        toast({
          title: 'Terms Required',
          description: 'Terms & Conditions accept karo pehle',
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }

      const { error } = await signUp(email, password, fullName, username);
      
      if (error) {
        let errorMessage = 'Signup failed';
        if (error.message.includes('already registered')) {
          errorMessage = 'Yeh email pehle se registered hai, login karo';
        } else if (error.message.includes('duplicate key')) {
          errorMessage = 'Yeh username already taken hai, dusra try karo';
        }
        toast({
          title: 'Signup Failed',
          description: errorMessage,
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Account Created! 🎉',
          description: 'Welcome to the gang!'
        });
        navigate('/');
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Kuch gadbad ho gayi, baad mein try karo',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (!email) {
        toast({
          title: 'Email Required',
          description: 'Email daalo pehle',
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }

      const { error } = await resetPassword(email);
      
      if (error) {
        toast({
          title: 'Error',
          description: 'Password reset link bhejne mein problem hui',
          variant: 'destructive'
        });
      } else {
        toast({
          title: 'Check Your Email! 📧',
          description: 'Password reset link bhej diya hai'
        });
        setIsForgotPassword(false);
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Kuch gadbad ho gayi',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isForgotPassword) {
    return (
      <div className="min-h-screen bg-chat-bg flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <button 
            onClick={() => setIsForgotPassword(false)}
            className="flex items-center gap-2 text-chat-text-secondary mb-6 hover:text-chat-text transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Login
          </button>
          
          <div className="bg-chat-surface rounded-2xl p-6 border border-chat-border">
            <h1 className="text-2xl font-bold text-chat-text mb-2">
              Password Bhool Gaye? 🤔
            </h1>
            <p className="text-chat-text-secondary mb-6">
              Email daalo, reset link bhej denge
            </p>
            
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-chat-text">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="mt-1 bg-chat-bg border-chat-border text-chat-text"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-chat-accent hover:bg-chat-accent/90"
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-chat-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-chat-surface rounded-2xl p-6 border border-chat-border">
          {isLogin ? (
            <>
              <h1 className="text-2xl font-bold text-chat-text mb-2">
                Welcome Back 👋
              </h1>
              <p className="text-chat-text-secondary mb-6">
                Login karke scene continue karo
              </p>
              
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="email" className="text-chat-text">Email / Username</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="mt-1 bg-chat-bg border-chat-border text-chat-text"
                  />
                </div>
                
                <div>
                  <Label htmlFor="password" className="text-chat-text">Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-chat-bg border-chat-border text-chat-text pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-chat-text-secondary"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-chat-accent hover:bg-chat-accent/90"
                  disabled={isLoading}
                >
                  {isLoading ? 'Logging in...' : 'Login'}
                </Button>
                
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="w-full text-center text-chat-accent hover:underline text-sm"
                >
                  Forgot Password?
                </button>
              </form>
              
              <div className="mt-6 pt-6 border-t border-chat-border">
                <p className="text-chat-text-secondary text-center text-sm mb-4">
                  Account nahi hai?
                </p>
                <Button 
                  variant="outline" 
                  className="w-full border-chat-border text-chat-text hover:bg-chat-bg"
                  onClick={() => setIsLogin(false)}
                >
                  Create Account
                </Button>
              </div>
              
              <p className="text-chat-text-secondary text-xs text-center mt-6">
                By logging in, you agree to our{' '}
                <a href="#" className="text-chat-accent hover:underline">Terms & Conditions</a>
                {' '}and{' '}
                <a href="#" className="text-chat-accent hover:underline">Privacy Policy</a>
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-chat-text mb-2">
                Account banao aur bakchodi shuru karo 😏
              </h1>
              
              <form onSubmit={handleSignup} className="space-y-4 mt-6">
                <div>
                  <Label htmlFor="fullName" className="text-chat-text">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Apna naam daalo"
                    className="mt-1 bg-chat-bg border-chat-border text-chat-text"
                  />
                </div>
                
                <div>
                  <Label htmlFor="username" className="text-chat-text">Username (unique)</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    placeholder="cool_username"
                    className="mt-1 bg-chat-bg border-chat-border text-chat-text"
                  />
                </div>
                
                <div>
                  <Label htmlFor="signupEmail" className="text-chat-text">Email Address</Label>
                  <Input
                    id="signupEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="mt-1 bg-chat-bg border-chat-border text-chat-text"
                  />
                </div>
                
                <div>
                  <Label htmlFor="signupPassword" className="text-chat-text">Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="signupPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-chat-bg border-chat-border text-chat-text pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-chat-text-secondary"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="confirmPassword" className="text-chat-text">Confirm Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-chat-bg border-chat-border text-chat-text pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-chat-text-secondary"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="terms"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                    className="mt-1 border-chat-border data-[state=checked]:bg-chat-accent"
                  />
                  <Label htmlFor="terms" className="text-chat-text-secondary text-sm cursor-pointer">
                    I agree to the{' '}
                    <a href="#" className="text-chat-accent hover:underline">Terms & Conditions</a>
                    {' '}and{' '}
                    <a href="#" className="text-chat-accent hover:underline">Privacy Policy</a>
                  </Label>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-chat-accent hover:bg-chat-accent/90"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
              
              <div className="mt-6 pt-6 border-t border-chat-border">
                <p className="text-chat-text-secondary text-center text-sm mb-4">
                  Already have an account?
                </p>
                <Button 
                  variant="outline" 
                  className="w-full border-chat-border text-chat-text hover:bg-chat-bg"
                  onClick={() => setIsLogin(true)}
                >
                  Login
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
