import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Badge } from './ui/badge'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import {
  MessageSquare,
  Send,
  Bell,
  Search,
  Plus,
  Users,
  Clock,
  AlertCircle
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from 'sonner'

interface Message {
  id: string
  sender: {
    id: string
    full_name: string
    avatar?: string
    is_instructor: boolean
  }
  recipient?: {
    id: string
    full_name: string
    avatar?: string
  }
  course?: {
    id: string
    title: string
  }
  title: string
  content: string
  is_urgent: boolean
  is_read: boolean
  created_at: string
  message_type: 'announcement' | 'direct' | 'course'
}

interface Conversation {
  id: string
  participant: {
    id: string
    full_name: string
    avatar?: string
    is_instructor: boolean
  }
  last_message: Message
  unread_count: number
  updated_at: string
}

interface User {
  id: string
  full_name: string
  email?: string
  avatar?: string
  is_instructor: boolean
}

interface Student {
  id: string
  full_name: string
  email?: string
  avatar?: string
}

interface Course {
  id: string
  title: string
}


interface MessagingSystemProps {
  user: User
}

export function MessagingSystem({ user }: MessagingSystemProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('announcements')
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewMessageModal, setShowNewMessageModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const endpoint = user.is_instructor ? '/instructor/messages/' : '/student/messages/'
      const response = await apiService.get(endpoint)

      if (!response.error && response.data) {
        setMessages(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchConversations = async () => {
    try {
      const response = await apiService.get('/messages/conversations/')
      if (!response.error && response.data) {
        setConversations(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    }
  }

  const sendMessage = async (recipientId?: string, courseId?: string, isAnnouncement = false) => {
    if (!newMessage.trim()) return

    try {
      const messageData = {
        content: newMessage,
        recipient_id: recipientId,
        course_id: courseId,
        is_announcement: isAnnouncement,
        message_type: isAnnouncement ? 'announcement' : 'direct'
      }

      const endpoint = user.is_instructor ? '/instructor/messages/send/' : '/messages/send/'
      const response = await apiService.post(endpoint, messageData)

      if (response.error) throw new Error(response.error)

      setNewMessage('')
      toast.success('Message sent successfully!')
      fetchMessages()
      fetchConversations()
    } catch (error) {
      void error
      toast.error('Failed to send message')
    }
  }

  const markAsRead = async (messageId: string) => {
    try {
      await apiService.post(`/messages/${messageId}/read/`, {})
      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId ? { ...msg, is_read: true } : msg
        )
      )
    } catch (error) {
      console.error('Failed to mark message as read:', error)
    }
  }


  const filteredMessages = messages.filter(message =>
    message.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.sender.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const announcements = filteredMessages.filter(msg => msg.message_type === 'announcement')
  const directMessages = filteredMessages.filter(msg => msg.message_type === 'direct')

  return (
    <div className="h-[600px] flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="compose">Compose</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 w-64"
              />
            </div>
            {user.is_instructor && (
              <Dialog open={showNewMessageModal} onOpenChange={setShowNewMessageModal}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Send New Message</DialogTitle>
                  </DialogHeader>
                  <NewMessageForm _onSend={sendMessage} />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Announcements Tab */}
        <TabsContent value="announcements" className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto p-4 space-y-4">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : announcements.length > 0 ? (
              announcements.map((message) => (
                <MessageCard
                  key={message.id}
                  message={message}
                  onMarkAsRead={markAsRead}
                  currentUser={user}
                />
              ))
            ) : (
              <div className="text-center py-8">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Announcements</h3>
                <p className="text-muted-foreground">
                  {user.is_instructor
                    ? "Send announcements to keep your students informed"
                    : "Announcements from your instructors will appear here"
                  }
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Direct Messages Tab */}
        <TabsContent value="messages" className="flex-1 flex">
          <div className="w-1/3 border-r">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Conversations</h3>
            </div>
            <div className="overflow-y-auto">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`p-4 border-b cursor-pointer hover:bg-accent/50 transition-colors ${
                    activeConversation === conversation.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => setActiveConversation(conversation.id)}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conversation.participant.avatar} />
                      <AvatarFallback>
                        {conversation.participant.full_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{conversation.participant.full_name}</p>
                        {conversation.participant.is_instructor && (
                          <Badge variant="secondary" className="text-xs">Instructor</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.last_message.content}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(conversation.updated_at).toLocaleString()}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {conversation.unread_count}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {activeConversation ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {directMessages
                    .filter(msg =>
                      msg.sender.id === activeConversation ||
                      msg.recipient?.id === activeConversation
                    )
                    .map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender.id === user.id ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender.id === user.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}>
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage(activeConversation)}
                    />
                    <Button onClick={() => sendMessage(activeConversation)}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Select a Conversation</h3>
                  <p className="text-muted-foreground">Choose a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Compose Tab */}
        <TabsContent value="compose" className="flex-1 p-4">
          <ComposeMessageForm user={user} onSend={sendMessage} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Message Card Component
interface MessageCardProps {
  message: Message
  onMarkAsRead: (messageId: string) => void
  currentUser: User
}

function MessageCard({ message, onMarkAsRead, currentUser }: MessageCardProps) {
  const handleClick = () => {
    if (!message.is_read && message.sender.id !== currentUser.id) {
      onMarkAsRead(message.id)
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        !message.is_read && message.sender.id !== currentUser.id ? 'border-primary/50 bg-primary/5' : ''
      }`}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={message.sender.avatar} />
            <AvatarFallback>
              {message.sender.full_name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-medium">{message.sender.full_name}</p>
              {message.sender.is_instructor && (
                <Badge variant="secondary" className="text-xs">Instructor</Badge>
              )}
              {message.is_urgent && (
                <Badge variant="destructive" className="text-xs flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Urgent
                </Badge>
              )}
              {!message.is_read && message.sender.id !== currentUser.id && (
                <div className="w-2 h-2 bg-primary rounded-full"></div>
              )}
            </div>

            <h4 className="font-semibold text-sm mb-1">{message.title}</h4>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
              {message.content}
            </p>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{new Date(message.created_at).toLocaleString()}</span>
              </div>
              {message.course && (
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{message.course.title}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// New Message Form Component
interface NewMessageFormProps {
  onSend: (recipientId?: string, courseId?: string, isAnnouncement?: boolean) => void
}

function NewMessageForm({ onSend }: NewMessageFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    recipient_id: '',
    course_id: '',
    is_urgent: false,
    is_announcement: false
  })
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])


  useEffect(() => {
    fetchStudentsAndCourses()
  }, [])

  const fetchStudentsAndCourses = async () => {
    try {
      const [studentsRes, coursesRes] = await Promise.all([
        apiService.get('/instructor/students/'),
        apiService.get('/instructor/courses/')
      ])

      if (!studentsRes.error) setStudents(studentsRes.data)
      if (!coursesRes.error) setCourses(coursesRes.data)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const handleSend = () => {
    onSend(
      formData.recipient_id || undefined,
      formData.course_id || undefined,
      formData.is_announcement
    )
    setFormData({
      title: '',
      content: '',
      recipient_id: '',
      course_id: '',
      is_urgent: false,
      is_announcement: false
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Message Type</label>
        <div className="flex gap-4 mt-2">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              checked={!formData.is_announcement}
              onChange={() => setFormData(prev => ({ ...prev, is_announcement: false }))}
            />
            <span>Direct Message</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              checked={formData.is_announcement}
              onChange={() => setFormData(prev => ({ ...prev, is_announcement: true }))}
            />
            <span>Announcement</span>
          </label>
        </div>
      </div>

      {!formData.is_announcement && (
        <div>
          <label className="text-sm font-medium">Recipient</label>
          <select
            value={formData.recipient_id}
            onChange={(e) => setFormData(prev => ({ ...prev, recipient_id: e.target.value }))}
            className="w-full mt-1 p-2 border rounded-md"
          >
            <option value="">Select student...</option>
            {students.map((student: Student) => (
              <option key={student.id} value={student.id}>
              {student.full_name || student.name} - {student.email}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="text-sm font-medium">Course (Optional)</label>
        <select
          value={formData.course_id}
          onChange={(e) => setFormData(prev => ({ ...prev, course_id: e.target.value }))}
          className="w-full mt-1 p-2 border rounded-md"
        >
          <option value="">Select course...</option>
          {courses.map((course: Course) => (
            <option key={course.id} value={course.id}>
            {course.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Subject</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="Message subject"
          className="mt-1"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Message</label>
        <textarea
          value={formData.content}
          onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Write your message..."
          rows={4}
          className="w-full mt-1 p-2 border rounded-md"
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="urgent"
          checked={formData.is_urgent}
          onChange={(e) => setFormData(prev => ({ ...prev, is_urgent: e.target.checked }))}
        />
        <label htmlFor="urgent" className="text-sm">Mark as urgent</label>
      </div>

      <Button onClick={handleSend} className="w-full">
        <Send className="h-4 w-4 mr-2" />
        Send Message
      </Button>
    </div>
  )
}

// Compose Message Form Component
interface ComposeMessageFormProps {
  user: User
  onSend: (recipientId?: string, courseId?: string, isAnnouncement?: boolean) => void
}

function ComposeMessageForm({ user }: ComposeMessageFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    recipient_id: '',
    course_id: '',
    is_urgent: false,
    is_announcement: false
  })
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])

  const [loading, setLoading] = useState(true)

useEffect(() => {
  const fetchData = async () => {
    try {
      if (user.is_instructor) {
        const [studentsRes, coursesRes] = await Promise.all([
          apiService.get('/instructor/students/'),
                                                            apiService.get('/courses/instructor/dashboard/')
        ])
        if (!studentsRes.error) setStudents(studentsRes.data || [])
          if (!coursesRes.error) setCourses(coursesRes.data?.courses || [])
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  void fetchData()
}, [user.is_instructor])



  const handleSend = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      const messageData = {
        title: formData.title,
        message: formData.content,
        course_id: formData.course_id || null,
        recipient_id: formData.recipient_id || null,
        is_urgent: formData.is_urgent,
        is_announcement: formData.is_announcement
      }

      const endpoint = user.is_instructor ? '/instructor/messages/send/' : '/messages/send/'
      const response = await apiService.post(endpoint, messageData)

      if (response.error) throw new Error(response.error)

      toast.success('Message sent successfully!')
      setFormData({
        title: '',
        content: '',
        recipient_id: '',
        course_id: '',
        is_urgent: false,
        is_announcement: false
      })

      // Refresh parent component
      window.location.reload()
    } catch {
      toast.error('Failed to send message')
    }

  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">Loading...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Compose New Message</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {user.is_instructor && (
          <div>
            <Label>Message Type</Label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="messageType"
                  checked={!formData.is_announcement}
                  onChange={() => setFormData(prev => ({ ...prev, is_announcement: false }))}
                />
                <span className="text-sm">Direct Message</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="messageType"
                  checked={formData.is_announcement}
                  onChange={() => setFormData(prev => ({ ...prev, is_announcement: true }))}
                />
                <span className="text-sm">Course Announcement</span>
              </label>
            </div>
          </div>
        )}

        {user.is_instructor && !formData.is_announcement && (
          <div>
            <Label htmlFor="recipient">Recipient</Label>
            <select
              id="recipient"
              value={formData.recipient_id}
              onChange={(e) => setFormData(prev => ({ ...prev, recipient_id: e.target.value }))}
              className="w-full mt-1 p-2 border rounded-md"
            >
              <option value="">Select student...</option>
              {students.map((student: Student) => (
                <option key={student.id} value={student.id}>
                  {student.full_name || student.name} - {student.email}
                </option>
              ))}
            </select>
          </div>
        )}

        {user.is_instructor && (
          <div>
            <Label htmlFor="course">Course (Optional)</Label>
            <select
              id="course"
              value={formData.course_id}
              onChange={(e) => setFormData(prev => ({ ...prev, course_id: e.target.value }))}
              className="w-full mt-1 p-2 border rounded-md"
            >
              <option value="">All courses / General</option>
              {courses.map((course: Course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <Label htmlFor="title">Subject *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Message subject"
            required
          />
        </div>

        <div>
          <Label htmlFor="content">Message *</Label>
          <Textarea
            id="content"
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            placeholder="Write your message here..."
            rows={6}
            required
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="urgent"
            checked={formData.is_urgent}
            onChange={(e) => setFormData(prev => ({ ...prev, is_urgent: e.target.checked }))}
          />
          <Label htmlFor="urgent" className="text-sm">Mark as urgent</Label>
        </div>

        <Button onClick={handleSend} className="w-full">
          <Send className="h-4 w-4 mr-2" />
          Send Message
        </Button>

        {!user.is_instructor && (
          <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-lg">
            <p className="font-medium mb-1">Student Messaging</p>
            <p>As a student, you can send messages to your instructors. Select a course to send course-specific questions, or leave it blank for general inquiries.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default MessagingSystem
