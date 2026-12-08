import '../styles/message.scss'

function Message({serverMessage}) {
  return (
    <div className="message">
      {serverMessage && <p>{serverMessage}</p>}
    </div>
  )
}

export default Message
