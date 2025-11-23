import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { X, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  username: string | null;
  email: string;
}

interface UserAutocompleteProps {
  selectedUsers: User[];
  onUsersChange: (users: User[]) => void;
  placeholder?: string;
}

export const UserAutocomplete = ({ selectedUsers, onUsersChange, placeholder = "Type to search users..." }: UserAutocompleteProps) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<User[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  const searchUsers = async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      console.log('Searching for users with query:', searchQuery);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, email')
        .or(`username.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`)
        .not('username', 'is', null)
        .limit(8);

      if (error) {
        console.error('Search error:', error);
        throw error;
      }

      console.log('Raw search results:', data);

      // Filter out already selected users
      const filtered = data?.filter(user => 
        !selectedUsers.some(selected => selected.id === user.id)
      ) || [];

      console.log('Filtered results:', filtered);
      setSuggestions(filtered);
    } catch (error) {
      console.error('Failed to search users:', error);
      toast({
        title: 'Error',
        description: 'Failed to search users',
        variant: 'destructive'
      });
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      searchUsers(query);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, selectedUsers]);

  const handleSelectUser = (user: User) => {
    console.log('Selecting user:', user);
    onUsersChange([...selectedUsers, user]);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleRemoveUser = (userId: string) => {
    onUsersChange(selectedUsers.filter(user => user.id !== userId));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-3">
      {/* Selected Users */}
      {selectedUsers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedUsers.map((user) => (
            <Badge
              key={user.id}
              variant="secondary"
              className="flex items-center gap-1 px-3 py-1 bg-modern-blue/10 text-modern-blue border border-modern-blue/20 hover:bg-modern-blue/20 transition-colors"
            >
              <Users className="h-3 w-3" />
              {user.username || user.email}
              <button
                type="button"
                onClick={() => handleRemoveUser(user.id)}
                className="ml-1 hover:bg-modern-blue/20 rounded-full p-0.5 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input with Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <Input
          ref={inputRef}
          value={query}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="h-11 text-base rounded-xl border-2 focus:border-modern-blue transition-all duration-200"
          style={{ 
            backgroundColor: 'var(--bg-color)', 
            borderColor: 'var(--divider-color)',
            color: 'var(--font-color)'
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
        />

        {/* Dropdown */}
        {isOpen && (
          <div 
            className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border-2 shadow-lg max-h-60 overflow-y-auto"
            style={{ 
              backgroundColor: 'var(--tiles-color)', 
              borderColor: 'var(--divider-color)'
            }}
          >
            {loading ? (
              <div className="p-3 text-center text-sm" style={{ color: 'var(--font-color)' }}>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-modern-blue/30 border-t-modern-blue rounded-full animate-spin" />
                  Searching...
                </div>
              </div>
            ) : suggestions.length > 0 ? (
              suggestions.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelectUser(user)}
                  className="w-full p-3 text-left hover:bg-modern-blue/10 transition-colors border-b last:border-b-0"
                  style={{ borderColor: 'var(--divider-color)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-modern-blue/20 rounded-full flex items-center justify-center">
                      <Users className="h-4 w-4 text-modern-blue" />
                    </div>
                    <div>
                      <div className="font-medium" style={{ color: 'var(--font-color)' }}>
                        {user.username}
                      </div>
                      <div className="text-sm opacity-70" style={{ color: 'var(--font-color)' }}>
                        {user.email}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : query.length >= 2 ? (
              <div className="p-3 text-center text-sm opacity-70" style={{ color: 'var(--font-color)' }}>
                No users found
              </div>
            ) : (
              <div className="p-3 text-center text-sm opacity-70" style={{ color: 'var(--font-color)' }}>
                Type at least 2 characters to search
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};