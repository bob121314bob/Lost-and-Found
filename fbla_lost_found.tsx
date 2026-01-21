import React, { useState, useEffect } from 'react';
import { Search, Upload, MessageSquare, MapPin, Calendar, Tag, Filter, CheckCircle, AlertCircle, Menu, X, Eye, User, Shield, LogOut, Bell, Archive, Clock } from 'lucide-react';

const LostFoundSystem = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    location: 'all',
    dateRange: 'all',
    color: 'all'
  });
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Initialize with sample data
  useEffect(() => {
    const sampleItems = [
      {
        id: 1,
        type: 'found',
        category: 'Electronics',
        title: 'Blue Water Bottle',
        description: 'Stainless steel water bottle with school logo sticker',
        location: 'Cafeteria',
        date: '2026-01-18',
        color: 'Blue',
        claimCode: 'BW8472',
        image: null,
        status: 'available',
        contactInfo: 'Ms. Johnson - Room 204',
        daysPosted: 2
      },
      {
        id: 2,
        type: 'found',
        category: 'Accessories',
        title: 'Black Backpack',
        description: 'JanSport backpack, slightly worn',
        location: 'Gym',
        date: '2026-01-17',
        color: 'Black',
        claimCode: 'BB3291',
        image: null,
        status: 'available',
        contactInfo: 'Coach Williams - Athletic Office',
        daysPosted: 3
      },
      {
        id: 3,
        type: 'found',
        category: 'Electronics',
        title: 'Calculator',
        description: 'TI-84 Plus graphing calculator',
        location: 'Math Wing - Hallway B',
        date: '2026-01-15',
        color: 'Gray',
        claimCode: 'TC5673',
        image: null,
        status: 'available',
        contactInfo: 'Mr. Davis - Room 312',
        daysPosted: 5
      },
      {
        id: 4,
        type: 'found',
        category: 'Clothing',
        title: 'Red Hoodie',
        description: 'Size Medium, Nike brand',
        location: 'Library',
        date: '2026-01-10',
        color: 'Red',
        claimCode: 'RH1234',
        image: null,
        status: 'available',
        contactInfo: 'Library Desk',
        daysPosted: 10
      }
    ];
    setItems(sampleItems);

    // Add sample notifications
    setNotifications([
      { id: 1, message: 'New item posted: Blue Water Bottle', time: '2 hours ago', read: false },
      { id: 2, message: 'Item claim pending approval', time: '5 hours ago', read: false }
    ]);
  }, []);

  // Categories and locations for filtering
  const categories = ['All', 'Electronics', 'Clothing', 'Accessories', 'Books', 'Sports Equipment', 'Other'];
  const locations = ['All', 'Cafeteria', 'Gym', 'Library', 'Math Wing - Hallway B', 'Science Wing', 'Main Office', 'Parking Lot', 'Main Hallway', 'Athletic Fields'];
  const colors = ['All', 'Black', 'White', 'Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Gray', 'Brown', 'Pink', 'Orange'];

  // Filter and search items
  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.color && item.color.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = filters.category === 'all' || item.category === filters.category;
    const matchesLocation = filters.location === 'all' || item.location === filters.location;
    const matchesColor = filters.color === 'all' || (item.color && item.color.toLowerCase() === filters.color.toLowerCase());
    
    // Date range filtering
    let matchesDate = true;
    if (filters.dateRange !== 'all' && item.date) {
      const itemDate = new Date(item.date);
      const today = new Date();
      const daysDiff = Math.floor((today - itemDate) / (1000 * 60 * 60 * 24));
      
      if (filters.dateRange === 'today') matchesDate = daysDiff === 0;
      else if (filters.dateRange === 'week') matchesDate = daysDiff <= 7;
      else if (filters.dateRange === 'month') matchesDate = daysDiff <= 30;
    }
    
    return matchesSearch && matchesCategory && matchesLocation && matchesColor && matchesDate && item.status === 'available';
  }).sort((a, b) => {
    // Sort by newest first (default) or oldest first
    if (sortBy === 'newest') {
      return new Date(b.date) - new Date(a.date);
    } else {
      return new Date(a.date) - new Date(b.date);
    }
  });

  // AI Chatbot handler
  const handleChatSubmit = async (message) => {
    const userMessage = { role: 'user', content: message };
    setChatMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            { 
              role: "user", 
              content: `You are a helpful assistant for a school Lost & Found website. Answer questions about how to report lost items, search for found items, claim items, or general questions about the system. Keep responses concise and friendly. User question: ${message}` 
            }
          ],
        })
      });

      const data = await response.json();
      const botResponse = data.content.map(item => item.text || "").join("\n");
      
      setChatMessages(prev => [...prev, { role: 'assistant', content: botResponse }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm having trouble connecting right now. Please try again or contact the main office for assistance." 
      }]);
    }
  };

  // Admin login/logout handlers
  const handleAdminLogin = () => {
    if (adminPassword === 'admin2026') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminPassword('');
      addNotification('Successfully logged in as administrator');
    } else {
      alert('Incorrect password. Try: admin2026');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setCurrentPage('home');
    addNotification('Successfully logged out');
  };

  // Add notification
  const addNotification = (message) => {
    const newNotif = {
      id: Date.now(),
      message,
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Mark notification as read
  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? {...n, read: true} : n));
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Form submission handlers
  const handleFoundItemSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: items.length + 1,
      type: 'found',
      category: formData.get('category'),
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      date: formData.get('date'),
      color: formData.get('color'),
      claimCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      status: isAdmin ? 'available' : 'pending',
      contactInfo: formData.get('contactInfo'),
      daysPosted: 0
    };
    setItems([...items, newItem]);
    addNotification(`Found item submitted: ${newItem.title}`);
    alert(`Item submitted! ${isAdmin ? 'Item is now live.' : 'Awaiting admin approval.'} Claim code: ${newItem.claimCode}`);
    e.target.reset();
    if (isAdmin) {
      setCurrentPage('browse');
    }
  };

  const handleLostItemSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: items.length + 1,
      type: 'lost',
      category: formData.get('category'),
      title: formData.get('title'),
      description: formData.get('description'),
      lastSeen: formData.get('lastSeen'),
      date: formData.get('date'),
      color: formData.get('color'),
      contactInfo: formData.get('contactInfo'),
      status: 'searching'
    };
    setItems([...items, newItem]);
    addNotification(`Lost item report submitted: ${newItem.title}`);
    alert('Lost item report submitted! We\'ll notify you if it\'s found.');
    e.target.reset();
    setCurrentPage('home');
  };

  // Admin actions
  const approveItem = (itemId) => {
    setItems(items.map(i => i.id === itemId ? {...i, status: 'available'} : i));
    const item = items.find(i => i.id === itemId);
    addNotification(`Item approved: ${item.title}`);
  };

  const rejectItem = (itemId) => {
    const item = items.find(i => i.id === itemId);
    setItems(items.filter(i => i.id !== itemId));
    addNotification(`Item rejected: ${item.title}`);
  };

  const markAsClaimed = (itemId) => {
    setItems(items.map(i => i.id === itemId ? {...i, status: 'claimed'} : i));
    const item = items.find(i => i.id === itemId);
    addNotification(`Item marked as claimed: ${item.title}`);
    setSelectedItem(null);
  };

  const archiveItem = (itemId) => {
    setItems(items.map(i => i.id === itemId ? {...i, status: 'archived'} : i));
    const item = items.find(i => i.id === itemId);
    addNotification(`Item archived: ${item.title}`);
  };

  // Auto-archive old items (60+ days)
  useEffect(() => {
    const checkOldItems = () => {
      items.forEach(item => {
        if (item.daysPosted >= 60 && item.status === 'available') {
          archiveItem(item.id);
        }
      });
    };
    checkOldItems();
  }, [items]);

  // Theme classes
  const themeClasses = highContrast ? 'bg-black text-yellow-300' : 'bg-gray-50 text-gray-900';
  const headerTheme = highContrast ? 'bg-yellow-300 text-black' : 'bg-gradient-to-r from-purple-900 to-purple-700';
  const cardTheme = highContrast ? 'bg-gray-900 border-yellow-300 border-2' : 'bg-white shadow-md';
  const buttonTheme = highContrast ? 'bg-yellow-300 text-black hover:bg-yellow-400' : 'bg-blue-500 text-white hover:bg-blue-600';

  // Navigation component
  const Navigation = () => (
    <nav className={`${headerTheme} text-white shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-400 p-2 rounded-lg">
              <Tag className="w-6 h-6 text-purple-900" />
            </div>
            <h1 className="text-xl font-bold">School Lost & Found</h1>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-6">
            <button onClick={() => setCurrentPage('home')} className={`hover:text-yellow-400 transition ${currentPage === 'home' ? 'text-yellow-400 font-semibold' : ''}`}>Home</button>
            <button onClick={() => setCurrentPage('browse')} className={`hover:text-yellow-400 transition ${currentPage === 'browse' ? 'text-yellow-400 font-semibold' : ''}`}>Browse Items</button>
            <button onClick={() => setCurrentPage('report-found')} className={`hover:text-yellow-400 transition ${currentPage === 'report-found' ? 'text-yellow-400 font-semibold' : ''}`}>Report Found</button>
            <button onClick={() => setCurrentPage('report-lost')} className={`hover:text-yellow-400 transition ${currentPage === 'report-lost' ? 'text-yellow-400 font-semibold' : ''}`}>Report Lost</button>
            {isAdmin && <button onClick={() => setCurrentPage('admin')} className={`hover:text-yellow-400 transition flex items-center gap-1 ${currentPage === 'admin' ? 'text-yellow-400 font-semibold' : ''}`}><Shield className="w-4 h-4" />Admin</button>}
          </div>

          {/* Accessibility & Admin Controls */}
          <div className="flex items-center space-x-3">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-purple-800 rounded-full transition relative"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white text-gray-900 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-semibold">Notifications</h3>
                    <button onClick={clearAllNotifications} className="text-xs text-blue-500 hover:text-blue-700">Clear All</button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500 text-center">No notifications</p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-3 hover:bg-gray-50 cursor-pointer ${!notif.read ? 'bg-blue-50' : ''}`}
                          onClick={() => markNotificationRead(notif.id)}
                        >
                          <p className="text-sm font-medium">{notif.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button 
              onClick={() => setHighContrast(!highContrast)}
              className="px-3 py-1 bg-yellow-400 text-purple-900 rounded-md text-sm font-medium hover:bg-yellow-300 transition"
              aria-label="Toggle high contrast mode"
            >
              High Contrast
            </button>
            
            {isAdmin ? (
              <button 
                onClick={handleLogout}
                className="px-3 py-1 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-500 transition flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <button 
                onClick={() => setShowAdminLogin(true)}
                className="px-3 py-1 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-500 transition"
              >
                Staff Login
              </button>
            )}
            
            <button 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <button onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 hover:bg-purple-800 rounded">Home</button>
            <button onClick={() => { setCurrentPage('browse'); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 hover:bg-purple-800 rounded">Browse Items</button>
            <button onClick={() => { setCurrentPage('report-found'); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 hover:bg-purple-800 rounded">Report Found</button>
            <button onClick={() => { setCurrentPage('report-lost'); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 hover:bg-purple-800 rounded">Report Lost</button>
            {isAdmin && <button onClick={() => { setCurrentPage('admin'); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 hover:bg-purple-800 rounded">Admin Panel</button>}
          </div>
        )}
      </div>
    </nav>
  );

  // Home Page
  const HomePage = () => (
    <div className="space-y-8">
      <div className={`${cardTheme} rounded-lg p-8 text-center`}>
        <h2 className="text-3xl font-bold text-purple-900 mb-4">Welcome to Lost & Found</h2>
        <p className="text-lg text-gray-700 mb-6">Lost something? Found something? We're here to help reunite items with their owners.</p>
        <div className="grid md:grid-cols-3 gap-6">
          <button 
            onClick={() => setCurrentPage('browse')}
            className={`${buttonTheme} p-6 rounded-lg transition transform hover:scale-105`}
          >
            <Search className="w-12 h-12 mx-auto mb-3" />
            <h3 className="font-semibold text-lg">Search Found Items</h3>
            <p className="text-sm mt-2 opacity-90">Browse items that have been found</p>
          </button>
          <button 
            onClick={() => setCurrentPage('report-found')}
            className={`${buttonTheme} p-6 rounded-lg transition transform hover:scale-105`}
          >
            <Upload className="w-12 h-12 mx-auto mb-3" />
            <h3 className="font-semibold text-lg">Report Found Item</h3>
            <p className="text-sm mt-2 opacity-90">Submit an item you found</p>
          </button>
          <button 
            onClick={() => setCurrentPage('report-lost')}
            className={`${buttonTheme} p-6 rounded-lg transition transform hover:scale-105`}
          >
            <AlertCircle className="w-12 h-12 mx-auto mb-3" />
            <h3 className="font-semibold text-lg">Report Lost Item</h3>
            <p className="text-sm mt-2 opacity-90">File a lost item report</p>
          </button>
        </div>
      </div>

      <div className={`${cardTheme} rounded-lg p-6`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-purple-900">Recent Found Items</h3>
          <button 
            onClick={() => setCurrentPage('browse')}
            className="text-blue-500 hover:text-blue-700 text-sm font-medium"
          >
            View All →
          </button>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {filteredItems.slice(0, 3).map(item => (
            <div 
              key={item.id} 
              className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
              onClick={() => setSelectedItem(item)}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-900">{item.title}</h4>
                <span className="bg-yellow-400 text-purple-900 px-2 py-1 rounded text-xs font-bold">NEW</span>
              </div>
              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{item.description}</p>
              <div className="flex items-center text-xs text-gray-500 space-x-3">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.location}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className={`${cardTheme} rounded-lg p-6 text-center`}>
          <Tag className="w-8 h-8 mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold text-gray-900">{items.filter(i => i.status === 'available').length}</p>
          <p className="text-sm text-gray-600">Items Available</p>
        </div>
        <div className={`${cardTheme} rounded-lg p-6 text-center`}>
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-gray-900">{items.filter(i => i.status === 'claimed').length}</p>
          <p className="text-sm text-gray-600">Items Claimed</p>
        </div>
        <div className={`${cardTheme} rounded-lg p-6 text-center`}>
          <Clock className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
          <p className="text-2xl font-bold text-gray-900">{items.filter(i => i.status === 'pending').length}</p>
          <p className="text-sm text-gray-600">Pending Approval</p>
        </div>
        <div className={`${cardTheme} rounded-lg p-6 text-center`}>
          <Archive className="w-8 h-8 mx-auto mb-2 text-gray-500" />
          <p className="text-2xl font-bold text-gray-900">{items.filter(i => i.status === 'archived').length}</p>
          <p className="text-sm text-gray-600">Archived Items</p>
        </div>
      </div>
    </div>
  );

  // Browse Items Page
  const BrowseItemsPage = () => (
    <div className="space-y-6">
      <div className={`${cardTheme} rounded-lg p-6`}>
        <h2 className="text-2xl font-bold text-purple-900 mb-4">Browse Found Items</h2>
        
        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by item name, description, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Search items"
          />
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`${buttonTheme} px-4 py-2 rounded-lg flex items-center gap-2 mb-4`}
        >
          <Filter className="w-4 h-4" />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>

        {/* Filters */}
        {showFilters && (
          <div className="grid md:grid-cols-5 gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {locations.map(loc => (
                  <option key={loc} value={loc.toLowerCase()}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <select
                value={filters.color}
                onChange={(e) => setFilters({...filters, color: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {colors.map(color => (
                  <option key={color} value={color.toLowerCase()}>{color}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Past Week</option>
                <option value="month">Past Month</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
            <div className="md:col-span-5">
              <button
                onClick={() => {
                  setFilters({ category: 'all', location: 'all', dateRange: 'all', color: 'all' });
                  setSortBy('newest');
                }}
                className="w-full px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{filteredItems.length}</span> items found
            {searchTerm && <span> matching "{searchTerm}"</span>}
          </p>
          <p className="text-xs text-gray-500">
            Sorted by: {sortBy === 'newest' ? 'Newest First' : 'Oldest First'}
          </p>
        </div>

        {/* Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">No items found matching your search.</p>
            <button 
              onClick={() => { setSearchTerm(''); setFilters({ category: 'all', location: 'all', dateRange: 'all' }); }}
              className={`${buttonTheme} mt-4 px-6 py-2 rounded-lg`}
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div key={item.id} className={`${cardTheme} rounded-lg p-5 hover:shadow-xl transition border border-gray-200`}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                  <div className="flex flex-col items-end gap-1">
                    <span className="bg-yellow-400 text-purple-900 px-2 py-1 rounded text-xs font-bold">
                      {item.daysPosted}d ago
                    </span>
                    {item.daysPosted >= 50 && (
                      <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                        Last Chance!
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-gray-700 mb-3 line-clamp-2">{item.description}</p>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-blue-500" />
                    <span>{item.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span>{item.date}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItem(item)}
                  className={`${buttonTheme} w-full py-2 rounded-lg font-medium`}
                >
                  View Details & Claim
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Report Found Item Page
  const ReportFoundPage = () => (
    <div className={`${cardTheme} rounded-lg p-8 max-w-2xl mx-auto`}>
      <h2 className="text-2xl font-bold text-purple-900 mb-6">Report a Found Item</h2>
      <form onSubmit={handleFoundItemSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Item Title *</label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g., Blue Water Bottle"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
          <select
            name="category"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {categories.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
          <textarea
            name="description"
            required
            rows="4"
            placeholder="Describe the item in detail (brand, condition, unique features)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location Found *</label>
          <select
            name="location"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {locations.filter(l => l !== 'All').map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Found *</label>
            <input
              type="date"
              name="date"
              required
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
            <input
              type="text"
              name="color"
              placeholder="e.g., Blue"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Contact Info *</label>
          <input
            type="text"
            name="contactInfo"
            required
            placeholder="e.g., Ms. Johnson - Room 204"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Photo (Optional)</label>
          <input
            type="file"
            accept="image/*"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <button type="submit" className={`${buttonTheme} flex-1 py-3 rounded-lg font-semibold text-lg`}>
            Submit Found Item
          </button>
          <button 
            type="button"
            onClick={() => setCurrentPage('home')}
            className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  // Report Lost Item Page
  const ReportLostPage = () => (
    <div className={`${cardTheme} rounded-lg p-8 max-w-2xl mx-auto`}>
      <h2 className="text-2xl font-bold text-purple-900 mb-6">Report a Lost Item</h2>
      <form onSubmit={handleLostItemSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Item Title *</label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g., Black Backpack"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
          <select
            name="category"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {categories.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
          <textarea
            name="description"
            required
            rows="4"
            placeholder="Describe your item in detail including any unique features"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Last Seen Location</label>
          <input
            type="text"
            name="lastSeen"
            placeholder="e.g., Near the gym entrance"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Lost *</label>
            <input
              type="date"
              name="date"
              required
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
            <input
              type="text"
              name="color"
              placeholder="e.g., Black"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Contact Info *</label>
          <input
            type="text"
            name="contactInfo"
            required
            placeholder="e.g., John Smith - john.smith@school.edu"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <button type="submit" className={`${buttonTheme} flex-1 py-3 rounded-lg font-semibold text-lg`}>
            Submit Lost Item Report
          </button>
          <button 
            type="button"
            onClick={() => setCurrentPage('home')}
            className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  // Admin Panel
  const AdminPanel = () => {
    const pendingItems = items.filter(item => item.status === 'pending');
    const availableItems = items.filter(item => item.status === 'available');
    const claimedItems = items.filter(item => item.status === 'claimed');
    
    return (
      <div className="space-y-6">
        <div className={`${cardTheme} rounded-lg p-6`}>
          <h2 className="text-2xl font-bold text-purple-900 mb-4 flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Admin Control Panel
          </h2>
          
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-3xl font-bold text-blue-600">{items.length}</p>
            </div>
            <div className="bg-yellow-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Pending Approval</p>
              <p className="text-3xl font-bold text-yellow-600">{pendingItems.length}</p>
            </div>
            <div className="bg-green-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Available Items</p>
              <p className="text-3xl font-bold text-green-600">{availableItems.length}</p>
            </div>
            <div className="bg-purple-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Claimed Items</p>
              <p className="text-3xl font-bold text-purple-600">{claimedItems.length}</p>
            </div>
          </div>

          {/* Pending Items Section */}
          <div className="mb-8">
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Pending Items ({pendingItems.length})
            </h3>
            {pendingItems.length === 0 ? (
              <p className="text-gray-600 bg-gray-50 p-4 rounded">No pending items</p>
            ) : (
              <div className="space-y-3">
                {pendingItems.map(item => (
                  <div key={item.id} className="border border-yellow-300 bg-yellow-50 rounded-lg p-4 flex justify-between items-center">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <p className="text-xs text-gray-500 mt-1">Location: {item.location} | Date: {item.date}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveItem(item.id)}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex items-center gap-1 transition"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => rejectItem(item.id)}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 flex items-center gap-1 transition"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available Items Management */}
          <div className="mb-8">
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Available Items ({availableItems.length})
            </h3>
            {availableItems.length === 0 ? (
              <p className="text-gray-600 bg-gray-50 p-4 rounded">No available items</p>
            ) : (
              <div className="space-y-3">
                {availableItems.map(item => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-center">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.location} | {item.date} | {item.daysPosted} days posted
                        {item.daysPosted >= 50 && <span className="text-red-500 font-bold"> - EXPIRING SOON!</span>}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => markAsClaimed(item.id)}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                      >
                        Mark Claimed
                      </button>
                      <button
                        onClick={() => archiveItem(item.id)}
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 flex items-center gap-1 transition"
                      >
                        <Archive className="w-4 h-4" />
                        Archive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Claimed Items */}
          <div>
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Recently Claimed Items ({claimedItems.length})
            </h3>
            {claimedItems.length === 0 ? (
              <p className="text-gray-600 bg-gray-50 p-4 rounded">No claimed items</p>
            ) : (
              <div className="space-y-3">
                {claimedItems.slice(0, 5).map(item => (
                  <div key={item.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Item Detail Modal
  const ItemDetailModal = () => {
    const [claimDescription, setClaimDescription] = useState('');
    const [claimCode, setClaimCode] = useState('');

    const handleClaim = () => {
      if (claimDescription.trim().length < 10) {
        alert('Please provide a detailed description of your item to verify ownership (at least 10 characters).');
        return;
      }
      addNotification(`Claim request submitted for: ${selectedItem.title}`);
      alert(`Claim request submitted!\n\nPlease contact: ${selectedItem.contactInfo}\nWith claim code: ${selectedItem.claimCode}\n\nThey will verify your description before releasing the item.`);
      setSelectedItem(null);
      setClaimDescription('');
      setClaimCode('');
    };

    if (!selectedItem) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedItem(null)}>
        <div className={`${cardTheme} rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-2xl font-bold text-purple-900">{selectedItem.title}</h3>
            <button onClick={() => setSelectedItem(null)} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Description</h4>
              <p className="text-gray-600">{selectedItem.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Category</h4>
                <p className="text-gray-600">{selectedItem.category}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Color</h4>
                <p className="text-gray-600">{selectedItem.color || 'Not specified'}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Location Found</h4>
                <p className="text-gray-600 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {selectedItem.location}
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Date Found</h4>
                <p className="text-gray-600 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {selectedItem.date}
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
                <User className="w-5 h-5" />
                Contact Information
              </h4>
              <p className="text-yellow-800 mb-2">{selectedItem.contactInfo}</p>
              <div className="bg-white p-3 rounded border border-yellow-200">
                <p className="text-sm text-gray-600">Claim Code</p>
                <p className="text-2xl font-bold text-purple-900 tracking-wider">{selectedItem.claimCode}</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">How to Claim This Item</h4>
              <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                <li>Describe unique details about your item below</li>
                <li>Submit your claim request</li>
                <li>Contact the finder with the claim code</li>
                <li>Verify your ownership and pick up your item</li>
              </ol>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Claim This Item</h4>
              <p className="text-sm text-gray-600 mb-3">To prevent false claims, please describe unique details about your item that aren't visible in the description above:</p>
              <textarea
                value={claimDescription}
                onChange={(e) => setClaimDescription(e.target.value)}
                rows="4"
                placeholder="Example: It has my name written inside the front pocket, or it has a small scratch on the bottom left corner..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-3"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleClaim}
                  className={`${buttonTheme} flex-1 py-3 rounded-lg font-semibold`}
                >
                  Submit Claim Request
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Chatbot Component
  const Chatbot = () => {
    const [input, setInput] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      if (input.trim()) {
        handleChatSubmit(input);
        setInput('');
      }
    };

    return (
      <div className="fixed bottom-4 right-4 z-50">
        {showChatbot ? (
          <div className={`${cardTheme} rounded-lg shadow-2xl w-96 h-[500px] flex flex-col`}>
            <div className="bg-purple-900 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h3 className="font-semibold flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Lost & Found Assistant
              </h3>
              <button onClick={() => setShowChatbot(false)} className="hover:bg-purple-800 p-1 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-500 mt-8">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="mb-2">Ask me anything!</p>
                  <div className="text-xs space-y-1">
                    <p>• How do I claim an item?</p>
                    <p>• Where do I report a found item?</p>
                    <p>• How long are items kept?</p>
                  </div>
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-800'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <button type="submit" className={`${buttonTheme} px-4 py-2 rounded-lg`}>
                  Send
                </button>
              </div>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setShowChatbot(true)}
            className="bg-purple-900 text-white p-4 rounded-full shadow-lg hover:bg-purple-800 transition transform hover:scale-110"
            aria-label="Open chatbot"
          >
            <MessageSquare className="w-6 h-6" />
          </button>
        )}
      </div>
    );
  };

  // Admin Login Modal
  const AdminLoginModal = () => {
    if (!showAdminLogin) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className={`${cardTheme} rounded-lg p-6 max-w-md w-full`}>
          <h3 className="text-xl font-bold text-purple-900 mb-4 flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Staff Login
          </h3>
          <input
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
            onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
          />
          <div className="flex gap-3">
            <button
              onClick={handleAdminLogin}
              className={`${buttonTheme} flex-1 py-2 rounded-lg font-semibold`}
            >
              Login
            </button>
            <button
              onClick={() => {setShowAdminLogin(false); setAdminPassword('');}}
              className="flex-1 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">Demo password: <span className="font-mono font-bold">admin2026</span></p>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${themeClasses}`}>
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'home' && <HomePage />}
        {currentPage === 'browse' && <BrowseItemsPage />}
        {currentPage === 'report-found' && <ReportFoundPage />}
        {currentPage === 'report-lost' && <ReportLostPage />}
        {currentPage === 'admin' && isAdmin && <AdminPanel />}
        {currentPage === 'admin' && !isAdmin && (
          <div className={`${cardTheme} rounded-lg p-12 text-center`}>
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">You must be logged in as an administrator to view this page.</p>
            <button 
              onClick={() => setShowAdminLogin(true)}
              className={`${buttonTheme} px-6 py-3 rounded-lg font-semibold`}
            >
              Login as Admin
            </button>
          </div>
        )}
      </main>

      <Chatbot />
      {selectedItem && <ItemDetailModal />}
      <AdminLoginModal />

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">School Lost & Found System | FBLA Web Design Project 2026</p>
          <p className="text-xs text-gray-400 mt-2">Built with React | Fully Accessible & Responsive</p>
        </div>
      </footer>
    </div>
  );
};

export default LostFoundSystem;