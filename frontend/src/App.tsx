
import Chat from './components/Chat';
import AuthProvider from './components/AuthProvider';
import CopilotkitProvider from './components/CopilotkitProvider';

function App() {

  return (
    <AuthProvider>
      <CopilotkitProvider>
        <Chat />
      </CopilotkitProvider>
    </AuthProvider>
  )
}

export default App
