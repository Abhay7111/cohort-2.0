import React from 'react'
import { FaceExpressionDetector } from '../../Expression/Component/fileExpression'
import Player from '../components/player'

function Home() {
  return (
    <div>
      <FaceExpressionDetector/>
      <Player />
    </div>
  )
}

export default Home
