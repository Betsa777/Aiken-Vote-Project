use aiken/crypto.{VerificationKeyHash}

pub type Actions {
  // Lancer une election
  Launched { periodL: Int, amountL: Int }
  //Ajouter un participant(addresse)
  Add { address: ByteArray }
  //addressP -> addresse du participant à voter
  //addressV ->adresse du votant
  Vote {
    addressP: ByteArray,
    addressV: ByteArray,
    pPubKeyHash: VerificationKeyHash,
    vPubKeyHash: VerificationKeyHash,
  }
}

pub type ElectionDatum {
  //participants addressses
  participants: List<ByteArray>,
  //Election validity period
  period: Int,
  amount: Int,
  //idElection -> addresse de ceux qui ont votés
  votants: List<ByteArray>,
  launched: Int,
}
